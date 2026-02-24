import { auth, currentUser } from '@clerk/nextjs/server';
import { pusherServer } from '@/lib/pusher-server';

export async function POST(req) {
  const { userId } = await auth();
  const user = await currentUser();

  if (!userId || !user) return new Response('Unauthorized', { status: 401 });

  const body = await req.formData();
  const socketId = body.get('socket_id');
  const channelName = body.get('channel_name');

  const authResponse = pusherServer.authorizeChannel(socketId, channelName, {
    user_id: userId,
    user_info: {
      name: user.firstName || 'Anonymous',
      avatar: user.imageUrl,
    },
  });

  return new Response(JSON.stringify(authResponse));
}
