import { Webhook } from 'svix';
import { headers } from 'next/headers';
import prisma from '@/lib/prisma';
import { logSafeError } from '@/utils/errorHandling';

export async function POST(req) {
  const CLERK_WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!CLERK_WEBHOOK_SECRET) {
    logSafeError('CLERK_WEBHOOK_CONFIG_ERROR', new Error('Webhook secret is not configured.'));
    return new Response('Webhook is not configured.', { status: 503 });
  }

  const headerPayload = await headers();
  const svix_id = headerPayload.get('svix-id');
  const svix_timestamp = headerPayload.get('svix-timestamp');
  const svix_signature = headerPayload.get('svix-signature');

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response('Invalid webhook request.', { status: 400 });
  }

  let body;
  try {
    body = await req.text();
    JSON.parse(body);
  } catch {
    return new Response('Invalid webhook request.', { status: 400 });
  }

  const wh = new Webhook(CLERK_WEBHOOK_SECRET);
  let evt;

  try {
    evt = wh.verify(body, {
      'svix-id': svix_id,
      'svix-timestamp': svix_timestamp,
      'svix-signature': svix_signature,
    });
  } catch (err) {
    logSafeError('CLERK_WEBHOOK_VERIFICATION_ERROR', err);
    return new Response('Webhook verification failed.', { status: 400 });
  }

  if (!evt?.data || typeof evt.data.id !== 'string' || typeof evt.type !== 'string') {
    return new Response('Invalid webhook payload.', { status: 400 });
  }

  const { id, email_addresses, image_url, username } = evt.data;
  const eventType = evt.type;

  console.log(`[CLERK_WEBHOOK] Processing ${eventType}.`);

  try {
    if (eventType === 'user.created' || eventType === 'user.updated') {
      const email = Array.isArray(email_addresses) ? email_addresses[0]?.email_address : null;
      
      if (!email) {
        return new Response('Webhook user is missing an email address.', { status: 400 });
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

      console.log('[CLERK_WEBHOOK] User sync completed.');
    } else if (eventType === 'user.deleted') {
      // Delete user and all related data (cascading deletes handled by Prisma schema)
      await prisma.user.delete({
        where: { id },
      });

      console.log('[CLERK_WEBHOOK] User deletion completed.');
    }

    return new Response('Webhook processed successfully', { status: 200 });
  } catch (error) {
    logSafeError('CLERK_WEBHOOK_PROCESSING_ERROR', error, { eventType });
    return new Response('Webhook could not be processed.', { status: 500 });
  }
}
