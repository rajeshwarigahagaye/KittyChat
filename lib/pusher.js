import PusherClient from 'pusher-js';

export const pusherClient = new PusherClient(
  process.env.NEXT_PUBLIC_PUSHER_KEY || '6cf841024fab422be633',
  {
    cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER || 'ap2',
    // Required for Presence channels to verify the user via Clerk
    userAuthentication: {
      endpoint: "/api/pusher/auth",
      transport: "ajax",
    },
    channelAuthorization: {
      endpoint: "/api/pusher/auth",
      transport: "ajax",
    },
  }
);