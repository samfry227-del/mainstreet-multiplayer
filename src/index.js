import { DurableObject } from "cloudflare:workers";

export class World extends DurableObject {
  async fetch(request) {
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("Server running!");
    }
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, message) {
    for (const s of this.ctx.getWebSockets()) {
      if (s === ws) continue;
      try {
        s.send(message);
      } catch (err) {
        console.warn("Broadcast send failed; closing stale socket:", err);
        try {
          s.close(1011, "Send failed");
        } catch {}
      }
    }
  }

  async webSocketClose(ws, code, reason) {
    try {
      ws.close(code, reason);
    } catch {}
  }

  async webSocketError(ws, error) {
    console.warn("WebSocket error:", error);
    try {
      ws.close(1011, "WebSocket error");
    } catch {}
  }
}

export default {
  fetch(request, env) {
    return env.WORLD.getByName("main").fetch(request);
  },
};
