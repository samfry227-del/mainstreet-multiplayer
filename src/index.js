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
      if (s !== ws) {
        try {
          s.send(message);
        }
        catch {}
      }
    }
  }
}

export default {
  fetch(request, env) {
    return env.WORLD.getByName("main").fetch(request);
  }
};

