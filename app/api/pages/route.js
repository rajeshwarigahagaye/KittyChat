export async function GET() {
  const pages = [
    { id: "home", name: "Home", path: "/home", description: "Welcome to Kitty World" },
    { id: "create", name: "Create", path: "/create", description: "Create a new pin" },
    { id: "message", name: "Message", path: "/message", description: "Chats and messages" },
     { id: "explore", name: "explore", path: "/explore", description: "Explore further" },
    { id: "notification", name: "Notification", path: "/notification", description: "Notifications center" },
    { id: "User", name: "User", path: "/user", description: "User profile" },
  ];
  return Response.json({ pages });
}
