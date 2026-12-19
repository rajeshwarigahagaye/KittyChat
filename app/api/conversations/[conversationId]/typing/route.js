import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher-server";
import { logSafeError } from "@/utils/errorHandling";

export async function POST(_request, { params }) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { conversationId } = await params;
    const conversation = await prisma.conversation.findFirst({
      where: { id: conversationId, users: { some: { id: userId } } },
      select: { id: true },
    });
    if (!conversation) return NextResponse.json({ error: "Conversation not found." }, { status: 404 });

    await pusherServer.trigger(`private-chat-${conversationId}`, "user-typing", { userId });
    return NextResponse.json({ success: true });
  } catch (error) {
    logSafeError("CONVERSATION_TYPING_EVENT_FAILED", error);
    return NextResponse.json({ error: "Typing status could not be sent." }, { status: 500 });
  }
}
