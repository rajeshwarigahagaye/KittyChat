import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(req) {
  try {
    const { userId } = await auth();
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('query')?.trim();

    if (!userId) return new NextResponse('Unauthorized', { status: 401 });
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
    console.error('[USERS_GET_ERROR]', error);
    return new NextResponse('Internal Error', { status: 500 });
  }
}
