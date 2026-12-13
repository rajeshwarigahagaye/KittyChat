import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { logSafeError } from "@/utils/errorHandling";

export async function GET(request, { params }) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { conversationId } = await params;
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
