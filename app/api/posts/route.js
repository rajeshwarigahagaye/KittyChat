import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { logSafeError } from "@/utils/errorHandling";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const IMAGE_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/gif", "image/webp"]);
const DATA_IMAGE_PATTERN = /^data:image\/(?:jpeg|png|gif|webp);base64,([A-Za-z0-9+/]+={0,2})$/;

export async function GET(request) {
  try {
    const { userId } = await auth();
    const { searchParams } = new URL(request.url);
    const onlyMine = searchParams.get("mine") === "true";

    if (onlyMine && !userId) {
      return NextResponse.json({ error: "Sign in to view your posts." }, { status: 401 });
    }

    const posts = await prisma.post.findMany({
      where: onlyMine ? { userId } : undefined,
      include: {
        user: {
          select: { id: true, username: true, imageUrl: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return NextResponse.json({ posts });
  } catch (error) {
    logSafeError("POSTS_GET_ERROR", error);
    return NextResponse.json({ error: "Posts could not be loaded." }, { status: 500 });
  }
}

export async function POST(request) {
  let userId;
  try {
    ({ userId } = await auth());
  } catch (error) {
    logSafeError("POSTS_AUTH_ERROR", error);
    return NextResponse.json(
      { error: "Your sign-in could not be verified. Please try again." },
      { status: 500 }
    );
  }

  if (!userId) {
    return NextResponse.json({ error: "Sign in to create a post." }, { status: 401 });
  }

  let payload;
  try {
    if (request.headers.get("content-type")?.includes("multipart/form-data")) {
      const formData = await request.formData();
      const uploadedImage = formData.get("imageFile");
      let imageUrl = formData.get("imageUrl");

      if (uploadedImage !== null) {
        if (
          typeof uploadedImage === "string" ||
          !IMAGE_MIME_TYPES.has(uploadedImage.type) ||
          uploadedImage.size === 0 ||
          uploadedImage.size > MAX_IMAGE_BYTES
        ) {
          return NextResponse.json(
            { error: "Choose a JPG, PNG, GIF, or WebP image smaller than 2 MB." },
            { status: 400 }
          );
        }

        const imageBytes = Buffer.from(await uploadedImage.arrayBuffer());
        imageUrl = `data:${uploadedImage.type};base64,${imageBytes.toString("base64")}`;
      }

      payload = {
        title: formData.get("title"),
        description: formData.get("description"),
        imageUrl: typeof imageUrl === "string" ? imageUrl : "",
      };
    } else {
      payload = await request.json();
    }
  } catch {
    return NextResponse.json({ error: "A valid post is required." }, { status: 400 });
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return NextResponse.json({ error: "A valid post is required." }, { status: 400 });
  }

  const title = typeof payload.title === "string" ? payload.title.trim() : "";
  const description = typeof payload.description === "string" ? payload.description.trim() : "";
  const imageUrl = typeof payload.imageUrl === "string" ? payload.imageUrl.trim() : "";

  if (!title || title.length > 120 || description.length > 5000) {
    return NextResponse.json(
      { error: "Add a title (up to 120 characters) and keep the description under 5,000 characters." },
      { status: 400 }
    );
  }

  if (imageUrl) {
    const dataImageMatch = imageUrl.match(DATA_IMAGE_PATTERN);
    if (dataImageMatch) {
      const base64 = dataImageMatch[1];
      if (base64.length > Math.ceil(MAX_IMAGE_BYTES / 3) * 4) {
        return NextResponse.json(
          { error: "Choose an image smaller than 2 MB." },
          { status: 400 }
        );
      }
      const imageBytes = Buffer.from(base64, "base64");
      if (imageBytes.length > MAX_IMAGE_BYTES || imageBytes.toString("base64") !== base64) {
        return NextResponse.json(
          { error: "Choose an image smaller than 2 MB." },
          { status: 400 }
        );
      }
    } else {
      try {
        const parsedImageUrl = new URL(imageUrl);
        if (!["http:", "https:"].includes(parsedImageUrl.protocol)) {
          throw new Error("Unsupported image URL protocol");
        }
      } catch {
        return NextResponse.json({ error: "Enter a valid image URL or upload an image." }, { status: 400 });
      }
    }
  }

  try {
    const clerkUser = await currentUser();
    const email = clerkUser?.emailAddresses[0]?.emailAddress;

    if (!clerkUser || !email) {
      return NextResponse.json({ error: "Your account needs an email to create a post." }, { status: 400 });
    }

    const user = await prisma.user.upsert({
      where: { id: userId },
      update: {
        email,
        username: clerkUser.username || email.split("@")[0],
        imageUrl: clerkUser.imageUrl || "",
      },
      create: {
        id: userId,
        email,
        username: clerkUser.username || email.split("@")[0],
        imageUrl: clerkUser.imageUrl || "",
      },
    });

    const post = await prisma.post.create({
      data: {
        content: description ? `${title}\n\n${description}` : title,
        imageUrl: imageUrl || null,
        userId: user.id,
      },
      select: { id: true, createdAt: true },
    });

    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    logSafeError("POST_CREATE_ERROR", error);
    return NextResponse.json({ error: "Your post could not be created." }, { status: 500 });
  }
}
