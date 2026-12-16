import PusherServer from 'pusher';

let pusherInstance;

function getPusherServer() {
  const appId = process.env.PUSHER_APP_ID?.trim();
  const key = process.env.NEXT_PUBLIC_PUSHER_KEY?.trim();
  const secret = process.env.PUSHER_SECRET?.trim();
  const missing = [
    !appId && "PUSHER_APP_ID",
    !key && "NEXT_PUBLIC_PUSHER_KEY",
    !secret && "PUSHER_SECRET",
  ].filter(Boolean);

  if (missing.length > 0) {
    throw new Error(`Missing Pusher environment variables: ${missing.join(", ")}`);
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
