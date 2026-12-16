import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { logSafeError } from '@/utils/errorHandling';

/**
 * GET /api/test-sync
 * Simple endpoint to test if current user is synced
 * Returns HTML page with sync status
 */
export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return new NextResponse(
        `<html>
          <body style="font-family: system-ui; padding: 40px; max-width: 600px; margin: 0 auto;">
            <h1>❌ Not Authenticated</h1>
            <p>Please sign in first.</p>
            <a href="/" style="color: #6366f1;">Go to Home</a>
          </body>
        </html>`,
        { headers: { 'Content-Type': 'text/html' } }
      );
    }

    const user = await prisma.user.findUnique({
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

    if (user) {
      return new NextResponse(
        `<html>
          <head>
            <style>
              body { font-family: system-ui; padding: 40px; max-width: 600px; margin: 0 auto; }
              .success { color: #10b981; }
              .info { background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0; }
              .stat { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
              .stat:last-child { border-bottom: none; }
              a { color: #6366f1; text-decoration: none; }
              a:hover { text-decoration: underline; }
            </style>
          </head>
          <body>
            <h1 class="success">✅ User Synced Successfully!</h1>
            
            <div class="info">
              <h3>User Details</h3>
              <div class="stat"><span>ID:</span><span>${user.id}</span></div>
              <div class="stat"><span>Username:</span><span>${user.username || 'Not set'}</span></div>
              <div class="stat"><span>Email:</span><span>${user.email}</span></div>
              <div class="stat"><span>Bio:</span><span>${user.bio || 'Not set'}</span></div>
              <div class="stat"><span>Location:</span><span>${user.location || 'Not set'}</span></div>
            </div>

            <div class="info">
              <h3>Statistics</h3>
              <div class="stat"><span>Posts:</span><span>${user._count.posts}</span></div>
              <div class="stat"><span>Followers:</span><span>${user._count.followers}</span></div>
              <div class="stat"><span>Following:</span><span>${user._count.following}</span></div>
              <div class="stat"><span>Messages:</span><span>${user._count.messages}</span></div>
            </div>

            <div class="info">
              <h3>Timestamps</h3>
              <div class="stat"><span>Created:</span><span>${new Date(user.createdAt).toLocaleString()}</span></div>
              <div class="stat"><span>Updated:</span><span>${new Date(user.updatedAt).toLocaleString()}</span></div>
            </div>

            <p>
              <a href="/api/user/me">View JSON Response</a> | 
              <a href="/">Go to Home</a>
            </p>
          </body>
        </html>`,
        { headers: { 'Content-Type': 'text/html' } }
      );
    } else {
      return new NextResponse(
        `<html>
          <body style="font-family: system-ui; padding: 40px; max-width: 600px; margin: 0 auto;">
            <h1 style="color: #ef4444;">❌ User Not Synced</h1>
            <p>Your Clerk user (ID: <code>${userId}</code>) is not in the Prisma database yet.</p>
            
            <h3>How to fix this:</h3>
            <ol>
              <li>Set up Clerk webhooks (see CLERK_PRISMA_SYNC.md)</li>
              <li>Or run: <code>node scripts/sync-clerk-users.js</code></li>
            </ol>

            <p>
              <a href="/" style="color: #6366f1;">Go to Home</a>
            </p>
          </body>
        </html>`,
        { headers: { 'Content-Type': 'text/html' } }
      );
    }
  } catch (error) {
    logSafeError('TEST_SYNC_ERROR', error);
    return new NextResponse(
      `<html>
        <body style="font-family: system-ui; padding: 40px; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #ef4444;">❌ Error</h1>
          <p>Kitty could not check the account sync status. Please try again later.</p>
          <a href="/" style="color: #6366f1;">Go to Home</a>
        </body>
      </html>`,
      { headers: { 'Content-Type': 'text/html' }, status: 500 }
    );
  }
}
