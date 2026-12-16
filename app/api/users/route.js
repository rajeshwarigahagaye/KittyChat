import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { logSafeError } from '@/utils/errorHandling';

export async function GET(req) {
  try {
    const { userId } = await auth();
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('query')?.trim();

    if (!userId) return NextResponse.json({ error: 'Please sign in to continue.' }, { status: 401 });
    if (!query || query.length < 2) return NextResponse.json([]);

    const users = await prisma.user.findMany({
      where: {
        AND: [
          { id: { not: userId } },
          {
            OR: [
              { username: { contains: query } },
              { email: { contains: query } },
            ],
          },
        ],
      },
      select: { id: true, username: true, email: true, imageUrl: true },
      take: 30,
    });

    return NextResponse.json(users);
  } catch (error) {
    logSafeError('USERS_GET_ERROR', error);
    return NextResponse.json({ error: 'Kitty members could not be loaded.' }, { status: 500 });
  }
}
