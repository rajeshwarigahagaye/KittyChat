import PusherServer from 'pusher';

let pusherInstance;

function getPusherServer() {
  const appId = process.env.PUSHER_APP_ID?.trim();
  const key = process.env.NEXT_PUBLIC_PUSHER_KEY?.trim();
  const secret = process.env.PUSHER_SECRET?.trim();
  if (!appId || !key || !secret) {
    throw new Error("Pusher environment variables are not configured.");
  }
  if (!pusherInstance) {
    pusherInstance = new PusherServer({
      appId,
      key,
      secret,
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER?.trim() || "ap2",
      useTLS: true,
    });
  }
  return pusherInstance;
}

export const pusherServer = {
  trigger(...args) {
    return getPusherServer().trigger(...args);
  },
  authorizeChannel(...args) {
    return getPusherServer().authorizeChannel(...args);
  },
};