import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { logSafeError } from '@/utils/errorHandling';

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user profile data, create if doesn't exist
    let user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        bio: true,
        location: true,
        username: true,
        email: true,
        imageUrl: true,
      },
    });

    // If user doesn't exist, create them from Clerk data
    if (!user) {
      const { currentUser } = await import('@clerk/nextjs/server');
      const clerkUser = await currentUser();

      const email = clerkUser?.emailAddresses[0]?.emailAddress;
      if (!email) {
        return NextResponse.json({ error: 'Your account needs an email to load profile details.' }, { status: 400 });
      }

      const newUser = await prisma.user.upsert({
        where: { id: userId },
        update: {},
        create: {
          id: userId,
          email,
          username: clerkUser.username || email.split('@')[0],
          imageUrl: clerkUser.imageUrl || '',
          bio: '',
          location: null,
        },
      });

      user = {
        bio: newUser.bio,
        location: newUser.location,
        username: newUser.username,
        email: newUser.email,
        imageUrl: newUser.imageUrl,
      };
    }

    // Get followers count
    const followersCount = await prisma.follow.count({
      where: { followingId: userId },
    });

    // Get following count
    const followingCount = await prisma.follow.count({
      where: { followerId: userId },
    });

    // Get posts count
    const postsCount = await prisma.post.count({
      where: { userId },
    });

    return NextResponse.json({
      followers: followersCount,
      following: followingCount,
      posts: postsCount,
      user,
    });
  } catch (error) {
    logSafeError('PROFILE_STATS_ERROR', error);
    return NextResponse.json({ 
      error: 'Failed to fetch profile stats',
      details: 'Please try again later.',
    }, { status: 500 });
  }
}
