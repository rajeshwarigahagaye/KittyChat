import { Webhook } from 'svix';
import { headers } from 'next/headers';
import prisma from '@/lib/prisma';

export async function POST(req) {
  const CLERK_WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!CLERK_WEBHOOK_SECRET) {
    throw new Error('Please add CLERK_WEBHOOK_SECRET to .env');
  }

  const headerPayload = await headers();
  const svix_id = headerPayload.get('svix-id');
  const svix_timestamp = headerPayload.get('svix-timestamp');
  const svix_signature = headerPayload.get('svix-signature');

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response('Error: Missing svix headers', { status: 400 });
  }

  const payload = await req.json();
  const body = JSON.stringify(payload);

  const wh = new Webhook(CLERK_WEBHOOK_SECRET);
  let evt;

  try {
    evt = wh.verify(body, {
      'svix-id': svix_id,
      'svix-timestamp': svix_timestamp,
      'svix-signature': svix_signature,
    });
  } catch (err) {
    console.error('Error verifying webhook:', err);
    return new Response('Error: Verification failed', { status: 400 });
  }

  const { id, email_addresses, image_url, username } = evt.data;
  const eventType = evt.type;

  console.log(`[CLERK_WEBHOOK] Processing ${eventType} for user ${id}`);

  try {
    if (eventType === 'user.created' || eventType === 'user.updated') {
      const email = email_addresses[0]?.email_address;
      
      if (!email) {
        console.error('[CLERK_WEBHOOK] No email found for user');
        return new Response('Error: No email found', { status: 400 });
      }

      await prisma.user.upsert({
        where: { id },
        update: {
          email,
          imageUrl: image_url,
          username: username || email.split('@')[0],
        },
        create: {
          id,
          email,
          imageUrl: image_url,
          username: username || email.split('@')[0],
          bio: '',
          location: null,
        },
      });

      console.log(`[CLERK_WEBHOOK] User ${id} synced successfully`);
    } else if (eventType === 'user.deleted') {
      // Delete user and all related data (cascading deletes handled by Prisma schema)
      await prisma.user.delete({
        where: { id },
      });

      console.log(`[CLERK_WEBHOOK] User ${id} deleted successfully`);
    }

    return new Response('Webhook processed successfully', { status: 200 });
  } catch (error) {
    console.error('[CLERK_WEBHOOK] Database error:', error);
    return new Response(`Error: ${error.message}`, { status: 500 });
  }
}
