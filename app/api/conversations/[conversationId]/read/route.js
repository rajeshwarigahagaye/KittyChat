import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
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

    const readAt = new Date();
    await prisma.conversationRead.upsert({
      where: { conversationId_userId: { conversationId, userId } },
      create: { conversationId, userId, lastReadAt: readAt },
      update: { lastReadAt: readAt },
    });

    return NextResponse.json({ readAt: readAt.toISOString() });
  } catch (error) {
    logSafeError("CONVERSATION_READ_UPDATE_FAILED", error);
    return NextResponse.json({ error: "Read status could not be updated." }, { status: 500 });
  }
}
