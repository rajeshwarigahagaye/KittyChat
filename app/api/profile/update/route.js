import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { logSafeError } from '@/utils/errorHandling';

export async function POST(req) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let payload;
    try {
      payload = await req.json();
    } catch {
      return NextResponse.json({ error: 'Please check the profile information and try again.' }, { status: 400 });
    }

    if (!payload || typeof payload !== 'object' || Array.isArray(payload)
      || (payload.bio !== undefined && typeof payload.bio !== 'string')
      || (payload.location !== undefined && typeof payload.location !== 'string')) {
      return NextResponse.json({ error: 'Please check the profile information and try again.' }, { status: 400 });
    }

    const bio = (payload.bio || '').trim();
    const location = (payload.location || '').trim();
    if (bio.length > 500 || location.length > 100) {
      return NextResponse.json({ error: 'Keep your bio under 500 characters and location under 100.' }, { status: 400 });
    }

    // Get user info from Clerk for initial creation
    const { currentUser } = await import('@clerk/nextjs/server');
    const clerkUser = await currentUser();

    if (!clerkUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    const email = clerkUser.emailAddresses[0]?.emailAddress;
    if (!email) {
      return NextResponse.json({ error: 'Your account needs an email to update profile details.' }, { status: 400 });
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
        email,
        username: clerkUser.username || email.split('@')[0],
        imageUrl: clerkUser.imageUrl || '',
        bio,
        location,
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
    logSafeError('PROFILE_UPDATE_ERROR', error);
    return NextResponse.json({ 
      error: 'Failed to update profile',
      details: 'Please try again later.',
    }, { status: 500 });
  }
}
