import Fastify from "fastify";
import websocket from "@fastify/websocket";

const server = Fastify({
  logger: true,
});

server.register(websocket);

server.get("/health", async () => {
  return { status: "ok", service: "gateway" };
});

server.get("/ws", { websocket: true }, (connection /*, req*/) => {
  connection.socket.on("message", (message) => {
    // Simple echo for now; will implement protocol later.
    connection.socket.send(message);
  });
});

const port = Number(process.env.GATEWAY_PORT || 3002);

async function start() {
  try {
    await server.listen({ port, host: "0.0.0.0" });
    server.log.info({ port }, "Gateway service started");
  } catch (err) {
    server.log.error(err, "Failed to start gateway service");
    process.exit(1);
  }
}

start();
