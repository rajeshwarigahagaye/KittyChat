import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { logSafeError } from '@/utils/errorHandling';

export async function POST(req) {
  try {
    const { userId: currentUserId } = await auth();
    if (!currentUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let payload;
    try {
      payload = await req.json();
    } catch {
      return NextResponse.json({ error: 'Choose a Kitty member and try again.' }, { status: 400 });
    }
    const targetUserId = typeof payload?.targetUserId === 'string' ? payload.targetUserId.trim() : '';
    if (!targetUserId) return NextResponse.json({ error: 'Choose a Kitty member and try again.' }, { status: 400 });

    if (currentUserId === targetUserId) {
      return NextResponse.json({ error: 'Cannot follow yourself' }, { status: 400 });
    }

    // Check if already following
    const existingFollow = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: currentUserId,
          followingId: targetUserId,
        },
      },
    });

    if (existingFollow) {
      return NextResponse.json({ error: 'Already following' }, { status: 400 });
    }

    // Create follow relationship
    await prisma.follow.create({
      data: {
        followerId: currentUserId,
        followingId: targetUserId,
      },
    });

    return NextResponse.json({ success: true, message: 'Followed successfully' });
  } catch (error) {
    if (error?.code === 'P2002') {
      return NextResponse.json({ error: 'You are already following this member.' }, { status: 409 });
    }
    logSafeError('FOLLOW_POST_ERROR', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const { userId: currentUserId } = await auth();
    if (!currentUserId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let payload;
    try {
      payload = await req.json();
    } catch {
      return NextResponse.json({ error: 'Choose a Kitty member and try again.' }, { status: 400 });
    }
    const targetUserId = typeof payload?.targetUserId === 'string' ? payload.targetUserId.trim() : '';
    if (!targetUserId) return NextResponse.json({ error: 'Choose a Kitty member and try again.' }, { status: 400 });

    // Delete follow relationship
    await prisma.follow.delete({
      where: {
        followerId_followingId: {
          followerId: currentUserId,
          followingId: targetUserId,
        },
      },
    });

    return NextResponse.json({ success: true, message: 'Unfollowed successfully' });
  } catch (error) {
    if (error?.code === 'P2025') {
      return NextResponse.json({ error: 'You are not following this member.' }, { status: 404 });
    }
    logSafeError('FOLLOW_DELETE_ERROR', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get list of users the current user is following
    const following = await prisma.follow.findMany({
      where: { followerId: userId },
      include: {
        following: {
          select: {
            id: true,
            username: true,
            email: true,
            imageUrl: true,
          },
        },
      },
    });

    return NextResponse.json({ 
      following: following.map(f => f.following) 
    });
  } catch (error) {
    logSafeError('FOLLOW_GET_ERROR', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
