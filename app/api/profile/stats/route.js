import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(req) {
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

      if (clerkUser) {
        const newUser = await prisma.user.create({
          data: {
            id: userId,
            email: clerkUser.emailAddresses[0]?.emailAddress || '',
            username: clerkUser.username || clerkUser.emailAddresses[0]?.emailAddress.split('@')[0] || '',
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
    console.error('[PROFILE_STATS_ERROR]', error);
    return NextResponse.json({ 
      error: 'Failed to fetch profile stats',
      details: error.message 
    }, { status: 500 });
  }
}
