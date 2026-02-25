import Fastify from "fastify";

const server = Fastify({
  logger: true,
});

server.get("/health", async () => {
  return { status: "ok", service: "api" };
});

const port = Number(process.env.API_PORT || 3001);

async function start() {
  try {
    await server.listen({ port, host: "0.0.0.0" });
    server.log.info({ port }, "API service started");
  } catch (err) {
    server.log.error(err, "Failed to start API service");
    process.exit(1);
  }
}

start();
