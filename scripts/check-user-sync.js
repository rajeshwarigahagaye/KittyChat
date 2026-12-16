/**
 * Quick script to check if current Clerk user exists in Prisma database
 * Run with: node scripts/check-user-sync.js <userId>
 */

import prisma from '../lib/prisma.js';

async function checkUserSync() {
  const userId = process.argv[2];

  if (!userId) {
    console.log('Usage: node scripts/check-user-sync.js <userId>');
    console.log('\nTo find your userId:');
    console.log('1. Sign in to your app');
    console.log('2. Open browser console');
    console.log('3. Run: await fetch("/api/users").then(r => r.json())');
    process.exit(1);
  }

  try {
    console.log(`Checking if user ${userId} exists in database...\n`);

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        posts: true,
        followers: true,
        following: true,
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
      console.log('✓ User found in database!\n');
      console.log('User Details:');
      console.log(`  ID: ${user.id}`);
      console.log(`  Username: ${user.username}`);
      console.log(`  Email: ${user.email}`);
      console.log(`  Image: ${user.imageUrl || 'Not set'}`);
      console.log(`  Bio: ${user.bio || 'Not set'}`);
      console.log(`  Location: ${user.location || 'Not set'}`);
      console.log(`\nStats:`);
      console.log(`  Posts: ${user._count.posts}`);
      console.log(`  Followers: ${user._count.followers}`);
      console.log(`  Following: ${user._count.following}`);
      console.log(`  Messages: ${user._count.messages}`);
    } else {
      console.log('✗ User NOT found in database');
      console.log('\nTo sync this user, either:');
      console.log('1. Run: node scripts/sync-clerk-users.js');
      console.log('2. Or trigger a webhook by updating the user in Clerk Dashboard');
    }
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkUserSync();
