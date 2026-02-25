import Fastify from "fastify";

const server = Fastify({
  logger: true,
});

server.get("/health", async () => {
  return { status: "ok", service: "ingestor" };
});

const port = Number(process.env.INGESTOR_PORT || 3003);

async function start() {
  try {
    await server.listen({ port, host: "0.0.0.0" });
    server.log.info({ port }, "Ingestor service started");
  } catch (err) {
    server.log.error(err, "Failed to start ingestor service");
    process.exit(1);
  }
}

start();
