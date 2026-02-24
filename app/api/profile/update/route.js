import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(req) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { bio, location } = await req.json();

    // Get user info from Clerk for initial creation
    const { currentUser } = await import('@clerk/nextjs/server');
    const clerkUser = await currentUser();

    if (!clerkUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Upsert user profile (create if doesn't exist, update if exists)
    const updatedUser = await prisma.user.upsert({
      where: { id: userId },
      update: {
        bio: bio || '',
        location: location || '',
      },
      create: {
        id: userId,
        email: clerkUser.emailAddresses[0]?.emailAddress || '',
        username: clerkUser.username || clerkUser.emailAddresses[0]?.emailAddress.split('@')[0] || '',
        imageUrl: clerkUser.imageUrl || '',
        bio: bio || '',
        location: location || '',
      },
    });

    return NextResponse.json({ 
      success: true, 
      user: {
        bio: updatedUser.bio,
        location: updatedUser.location,
      }
    });
  } catch (error) {
    console.error('[PROFILE_UPDATE_ERROR]', error);
    return NextResponse.json({ 
      error: 'Failed to update profile',
      details: error.message 
    }, { status: 500 });
  }
}
