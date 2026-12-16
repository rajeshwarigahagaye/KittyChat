export async function GET(request) {
  const url = new URL(request.url);
  const term = (url.searchParams.get("term") || "").toLowerCase();

  const pages = [
    { id: "home", name: "Home", path: "/", description: "Welcome to Kitty World" },
    { id: "create", name: "Create", path: "/create", description: "Create a new pin" },
    { id: "message", name: "Message", path: "/message", description: "Chats and messages" },
     { id: "explore", name: "explore", path: "/explore", description: "Explore further" },
    { id: "notification", name: "Notification", path: "/notification", description: "Notifications center" },
    { id: "User", name: "User", path: "/user", description: "User profile" },
  ];

  const results = term
    ? pages.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term) ||
          p.id.toLowerCase().includes(term) ||
          p.path.toLowerCase().includes(term)
      )
    : [];

  return Response.json({ results });
}
