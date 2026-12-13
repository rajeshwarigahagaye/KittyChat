import PusherServer from 'pusher';

const missingPusherSettings = [
  !process.env.PUSHER_APP_ID && "PUSHER_APP_ID",
  !process.env.NEXT_PUBLIC_PUSHER_KEY && "NEXT_PUBLIC_PUSHER_KEY",
  !process.env.PUSHER_SECRET && "PUSHER_SECRET",
].filter(Boolean);

if (missingPusherSettings.length > 0) {
  console.warn("[PUSHER_CONFIGURATION] Missing required environment variables:", missingPusherSettings);
}

export const pusherServer = new PusherServer({
  appId: process.env.PUSHER_APP_ID,
  key: process.env.NEXT_PUBLIC_PUSHER_KEY,
  secret: process.env.PUSHER_SECRET,
  cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER || 'ap2',
  useTLS: true,
});
