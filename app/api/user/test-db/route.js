import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { logSafeError } from '@/utils/errorHandling';

/**
 * GET /api/user/test-db
 * Comprehensive test endpoint to verify all user database connections
 */
export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Test 1: Check if user exists in database
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json({
        success: false,
        error: 'User not found in database',
        message: 'Please run: node scripts/sync-clerk-users.js',
      }, { status: 404 });
    }

    // Test 2: Get user with all relations
    const userWithRelations = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        posts: {
          take: 5,
          orderBy: { createdAt: 'desc' },
        },
        followers: {
          take: 5,
          include: {
            follower: {
              select: {
                id: true,
                username: true,
                imageUrl: true,
              },
            },
          },
        },
        following: {
          take: 5,
          include: {
            following: {
              select: {
                id: true,
                username: true,
                imageUrl: true,
              },
            },
          },
        },
        messages: {
          take: 5,
          orderBy: { createdAt: 'desc' },
        },
        conversations: {
          take: 5,
          orderBy: { lastMessageAt: 'desc' },
        },
        _count: {
          select: {
            posts: true,
            followers: true,
            following: true,
            messages: true,
            conversations: true,
          },
        },
      },
    });

    // Test 3: Test database write operation (update user)
    const updateTest = await prisma.user.update({
      where: { id: userId },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json({
      success: true,
      message: 'All database connections working!',
      tests: {
        userExists: !!user,
        canRead: !!userWithRelations,
        canWrite: !!updateTest,
      },
      user: {
        id: userWithRelations.id,
        username: userWithRelations.username,
        email: userWithRelations.email,
        bio: userWithRelations.bio,
        location: userWithRelations.location,
        imageUrl: userWithRelations.imageUrl,
        createdAt: userWithRelations.createdAt,
        updatedAt: userWithRelations.updatedAt,
      },
      stats: userWithRelations._count,
      recentData: {
        posts: userWithRelations.posts.length,
        followers: userWithRelations.followers.length,
        following: userWithRelations.following.length,
        messages: userWithRelations.messages.length,
        conversations: userWithRelations.conversations.length,
      },
      connections: {
        posts: userWithRelations.posts.map(p => ({
          id: p.id,
          content: p.content.substring(0, 50) + '...',
          createdAt: p.createdAt,
        })),
        followers: userWithRelations.followers.map(f => ({
          id: f.follower.id,
          username: f.follower.username,
          imageUrl: f.follower.imageUrl,
        })),
        following: userWithRelations.following.map(f => ({
          id: f.following.id,
          username: f.following.username,
          imageUrl: f.following.imageUrl,
        })),
      },
    });
  } catch (error) {
    logSafeError('USER_TEST_DB_ERROR', error);
    return NextResponse.json({
      success: false,
      error: 'The database check could not be completed.',
    }, { status: 500 });
  }
}
