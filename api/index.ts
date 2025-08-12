import type { VercelRequest, VercelResponse } from "@vercel/node";

export default async (req: VercelRequest, res: VercelResponse) => {
  // Handle CORS
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, OPTIONS",
  );
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  // Handle API routes
  if (req.url?.startsWith("/api/ping")) {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
    return;
  }

  if (req.url?.startsWith("/api/demo")) {
    res.json({
      message: "Demo endpoint working on Vercel!",
      timestamp: new Date().toISOString(),
    });
    return;
  }

  // Default response
  res.status(404).json({ error: "API endpoint not found" });
};
