import { auth, currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

/**
 * GET /api/user/ensure
 * Ensures the current user exists in the database
 * Creates them if they don't exist
 */
export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user exists
    let user = await prisma.user.findUnique({
      where: { id: userId },
    });

    // If user doesn't exist, create them
    if (!user) {
      const clerkUser = await currentUser();

      if (!clerkUser) {
        return NextResponse.json({ error: 'User not found in Clerk' }, { status: 404 });
      }

      user = await prisma.user.create({
        data: {
          id: userId,
          email: clerkUser.emailAddresses[0]?.emailAddress || '',
          username: clerkUser.username || clerkUser.emailAddresses[0]?.emailAddress.split('@')[0] || '',
          imageUrl: clerkUser.imageUrl || '',
          bio: '',
          location: null,
        },
      });

      return NextResponse.json({
        success: true,
        created: true,
        message: 'User created in database',
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
        },
      });
    }

    return NextResponse.json({
      success: true,
      created: false,
      message: 'User already exists',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    console.error('[USER_ENSURE_ERROR]', error);
    return NextResponse.json({
      error: 'Failed to ensure user exists',
      details: error.message,
    }, { status: 500 });
  }
}
