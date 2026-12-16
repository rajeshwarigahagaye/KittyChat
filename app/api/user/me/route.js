import { auth, currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { logSafeError } from '@/utils/errorHandling';

/**
 * GET /api/user/me
 * Returns current user info from both Clerk and Prisma database
 */
export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from Clerk
    const clerkUser = await currentUser();

    // Get user from Prisma database
    const prismaUser = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        _count: {
          select: {
            posts: true,
            followers: true,
            following: true,
            messages: true,
          },
        },
      },
    });

    return NextResponse.json({
      clerk: {
        id: clerkUser.id,
        username: clerkUser.username,
        email: clerkUser.emailAddresses[0]?.emailAddress,
        imageUrl: clerkUser.imageUrl,
        firstName: clerkUser.firstName,
        lastName: clerkUser.lastName,
      },
      prisma: prismaUser ? {
        id: prismaUser.id,
        username: prismaUser.username,
        email: prismaUser.email,
        imageUrl: prismaUser.imageUrl,
        bio: prismaUser.bio,
        location: prismaUser.location,
        stats: prismaUser._count,
        createdAt: prismaUser.createdAt,
        updatedAt: prismaUser.updatedAt,
      } : null,
      synced: !!prismaUser,
    });
  } catch (error) {
    logSafeError('USER_ME_ERROR', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
