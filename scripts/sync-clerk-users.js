/**
 * Script to sync existing Clerk users to Prisma database
 * Run with: node scripts/sync-clerk-users.js
 */

import { clerkClient } from '@clerk/nextjs/server';
import prisma from '../lib/prisma.js';

async function syncClerkUsers() {
  console.log('Starting Clerk user sync...\n');

  try {
    // Fetch all users from Clerk
    const client = await clerkClient();
    const clerkUsers = await client.users.getUserList({ limit: 500 });
    
    console.log(`Found ${clerkUsers.data.length} users in Clerk\n`);

    let synced = 0;
    let errors = 0;

    for (const user of clerkUsers.data) {
      try {
        const email = user.emailAddresses[0]?.emailAddress;
        
        if (!email) {
          console.warn(`⚠ Skipping user ${user.id} - no email found`);
          errors++;
          continue;
        }

        await prisma.user.upsert({
          where: { id: user.id },
          update: {
            email,
            imageUrl: user.imageUrl,
            username: user.username || email.split('@')[0],
          },
          create: {
            id: user.id,
            email,
            imageUrl: user.imageUrl,
            username: user.username || email.split('@')[0],
            bio: '',
            location: null,
          },
        });

        console.log(`✓ Synced user: ${user.username || email} (${user.id})`);
        synced++;
      } catch (error) {
        console.error(`✗ Error syncing user ${user.id}:`, error.message);
        errors++;
      }
    }

    console.log(`\n✓ Sync complete!`);
    console.log(`  - Successfully synced: ${synced} users`);
    console.log(`  - Errors: ${errors}`);

  } catch (error) {
    console.error('Fatal error during sync:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

syncClerkUsers();
