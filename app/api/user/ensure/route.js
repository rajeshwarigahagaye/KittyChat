import { auth, currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { logSafeError } from '@/utils/errorHandling';

async function findUserById(userId) {
  return prisma.user.findUnique({ where: { id: userId } });
}

async function reconcileUser(userId, email) {
  const existingUser = await prisma.user.findUnique({ where: { email } });

  if (!existingUser) {
    return null;
  }

  try {
    return await prisma.user.update({
      where: { email },
      data: { id: userId },
    });
  } catch (error) {
    if (error.code !== 'P2002' && error.code !== 'P2025') {
      throw error;
    }

    const user = await findUserById(userId);
    if (user) {
      return user;
    }

    throw error;
  }
}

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
    let user = await findUserById(userId);

    // If user doesn't exist, create them
    if (!user) {
      const clerkUser = await currentUser();

      if (!clerkUser) {
        return NextResponse.json({ error: 'User not found in Clerk' }, { status: 404 });
      }

      const email = clerkUser.emailAddresses[0]?.emailAddress;
      if (!email) {
        return NextResponse.json({ error: 'User has no email address in Clerk' }, { status: 400 });
      }

      user = await reconcileUser(userId, email);
      let created = false;

      if (!user) {
        try {
          user = await prisma.user.create({
            data: {
              id: userId,
              email,
              username: clerkUser.username || email.split('@')[0],
              imageUrl: clerkUser.imageUrl || '',
              bio: '',
              location: null,
            },
          });
          created = true;
        } catch (error) {
          if (error.code !== 'P2002') {
            throw error;
          }

          user = await findUserById(userId) || await reconcileUser(userId, email);
          if (!user) {
            throw error;
          }
        }
      }

      return NextResponse.json({
        success: true,
        created,
        message: created ? 'User created in database' : 'User already exists',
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
    logSafeError('USER_ENSURE_ERROR', error);
    return NextResponse.json({
      error: "Kitty couldn't verify your profile. Please try again.",
      details: 'Please try again later.',
    }, { status: 500 });
  }
}
