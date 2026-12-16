/**
 * Quick script to sync the current Clerk user to database
 * This is a simplified version that creates a user based on Clerk ID
 */

import prisma from '../lib/prisma.js';

async function syncCurrentUser() {
  // You need to provide your Clerk user ID here
  const userId = process.argv[2];

  if (!userId) {
    console.log('❌ Please provide your Clerk user ID');
    console.log('\nUsage: node scripts/sync-current-user.js <userId>');
    console.log('\nTo find your userId:');
    console.log('1. Sign in to your app');
    console.log('2. Open browser console');
    console.log('3. Type: window.Clerk.user.id');
    process.exit(1);
  }

  try {
    console.log(`Syncing user ${userId}...\n`);

    // Create a basic user record
    const user = await prisma.user.upsert({
      where: { id: userId },
      update: {
        updatedAt: new Date(),
      },
      create: {
        id: userId,
        email: `user_${userId}@temp.com`, // Temporary email
        username: `user_${userId.substring(0, 8)}`,
        imageUrl: '',
        bio: '',
        location: null,
      },
    });

    console.log('✅ User synced successfully!');
    console.log(`   ID: ${user.id}`);
    console.log(`   Username: ${user.username}`);
    console.log(`   Email: ${user.email}`);
    console.log('\n💡 Now you can update your profile in the app!');
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

syncCurrentUser();
