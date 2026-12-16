import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { logSafeError } from "@/utils/errorHandling";
import { pusherServer } from "@/lib/pusher-server";

export async function GET(request, { params }) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { conversationId } = await params;
    if (typeof conversationId !== "string" || !conversationId.trim()) {
      return NextResponse.json({ error: "Conversation ID is required." }, { status: 400 });
    }
    const conversation = await prisma.conversation.findFirst({
      where: { id: conversationId, users: { some: { id: userId } } },
      select: { id: true },
    });
    if (!conversation) return NextResponse.json({ error: "Conversation not found." }, { status: 404 });

    const { searchParams } = new URL(request.url);
    const afterValue = searchParams.get("after");
    const after = afterValue ? new Date(afterValue) : null;
    if (after && Number.isNaN(after.getTime())) {
      return NextResponse.json({ error: "The message cursor is invalid." }, { status: 400 });
    }

    const messages = await prisma.message.findMany({
      where: {
        conversationId,
        ...(after ? { createdAt: { gte: after } } : {}),
      },
      include: { sender: { select: { id: true, username: true, imageUrl: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return NextResponse.json({ messages: messages.reverse() });
  } catch (error) {
    logSafeError("CONVERSATION_MESSAGES_GET_ERROR", error);
    return NextResponse.json({ error: "Messages could not be loaded." }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { conversationId } = await params;
    if (typeof conversationId !== "string" || !conversationId.trim()) {
      return NextResponse.json({ error: "Conversation ID is required." }, { status: 400 });
    }

    let payload;
    try {
      payload = await request.json();
    } catch {
      return NextResponse.json({ error: "Please enter a message." }, { status: 400 });
    }

    const body = typeof payload?.body === "string"
      ? payload.body.trim()
      : typeof payload?.text === "string"
        ? payload.text.trim()
        : "";
    if (!body) return NextResponse.json({ error: "Message cannot be empty." }, { status: 400 });
    if (body.length > 5000) {
      return NextResponse.json({ error: "Messages must be 5000 characters or fewer." }, { status: 400 });
    }

    const conversation = await prisma.conversation.findFirst({
      where: { id: conversationId, users: { some: { id: userId } } },
      select: { id: true },
    });
    if (!conversation) {
      return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
    }

    const message = await prisma.$transaction(async (transaction) => {
      const savedMessage = await transaction.message.create({
        data: {
          body,
          conversationId: conversation.id,
          senderId: userId,
        },
        include: { sender: { select: { id: true, username: true, imageUrl: true } } },
      });
      await transaction.conversation.update({
        where: { id: conversation.id },
        data: { lastMessageAt: savedMessage.createdAt },
      });
      return savedMessage;
    });

    const messagePayload = {
      id: message.id,
      text: body,
      body,
      userId,
      senderId: userId,
      userImage: message.sender.imageUrl || "",
      senderName: message.sender.username || "Kitty member",
      createdAt: message.createdAt.toISOString(),
    };

    let realtime = true;
    try {
      await pusherServer.trigger(`private-chat-${conversationId}`, "new-message", messagePayload);
    } catch (error) {
      realtime = false;
      logSafeError("CONVERSATION_LIVE_DELIVERY_FAILED", error, { endpoint: "messages POST" });
    }

    return NextResponse.json({ success: true, message: messagePayload, realtime });
  } catch (error) {
    logSafeError("CONVERSATION_MESSAGES_POST_ERROR", error);
    return NextResponse.json({ error: "Your message could not be sent." }, { status: 500 });
  }
}
