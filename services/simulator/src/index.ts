import Fastify from "fastify";
import { z } from "zod";
import {
  newEventId,
  nowMs,
  SoccerEventType,
  validateEvent,
} from "@soccer-live/shared";
import { redis } from "./redis";

const server = Fastify({
  logger: true,
});

server.get("/health", async () => {
  return { status: "ok", service: "simulator" };
});

const startSchema = z.object({
  matchId: z.string().optional(),
  teamA: z.string(),
  teamB: z.string(),
  speedMs: z.number().int().positive().optional(),
});

const DEFAULT_SPEED_MS = 500;

type MatchLoop = {
  interval: NodeJS.Timeout;
  seq: number;
  clockMs: number;
  teamA: string;
  teamB: string;
};

const activeMatches = new Map<string, MatchLoop>();

function randomBetween(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

server.post("/simulate/start", async (request, reply) => {
  const parseResult = startSchema.safeParse(request.body);
  if (!parseResult.success) {
    request.log.warn(
      { errors: parseResult.error.format() },
      "Invalid simulate/start payload"
    );
    return reply.status(400).send({
      error: "Bad Request",
      details: parseResult.error.format(),
    });
  }

  const { matchId: maybeMatchId, teamA, teamB, speedMs } = parseResult.data;
  const matchId = maybeMatchId ?? `m_${Date.now()}`;
  const intervalMs = speedMs ?? DEFAULT_SPEED_MS;

  if (activeMatches.has(matchId)) {
    return reply.status(409).send({
      error: "Conflict",
      message: `Simulation already running for match ${matchId}`,
    });
  }

  const loop: MatchLoop = {
    interval: setInterval(() => {}, intervalMs),
    seq: 0,
    clockMs: 0,
    teamA,
    teamB,
  };

  // Replace the no-op interval with a real one
  clearInterval(loop.interval);

  const interval = setInterval(async () => {
    loop.seq += 1;
    loop.clockMs += intervalMs;

    const timestampMs = nowMs();
    const type = randomChoice([
      SoccerEventType.PASS,
      SoccerEventType.SHOT,
      SoccerEventType.CARRY,
      SoccerEventType.TACKLE,
      SoccerEventType.FOUL,
      SoccerEventType.RECOVERY,
      SoccerEventType.INTERCEPTION,
    ]);

    const attackingTeam =
      Math.random() < 0.5 ? loop.teamA : loop.teamB;

    const x = randomBetween(0, 1);
    const y = randomBetween(0, 1);
    const endX = randomBetween(0, 1);
    const endY = randomBetween(0, 1);

    const eventCandidate = {
      matchId,
      eventId: newEventId(),
      seq: loop.seq,
      timestampMs,
      matchClockMs: loop.clockMs,
      period: loop.clockMs < 45 * 60 * 1000 ? 1 : 2,
      type,
      teamId: attackingTeam,
      playerId: `${attackingTeam}-p${Math.ceil(Math.random() * 11)}`,
      x,
      y,
      endX,
      endY,
      metadata: {},
    };

    let event;
    try {
      event = validateEvent(eventCandidate);
    } catch (err) {
      server.log.error(
        { err, eventCandidate },
        "Generated event failed validation; skipping"
      );
      return;
    }

    const streamKey = `stream:match:${matchId}`;

    try {
      await redis.xadd(streamKey, "*", "event", JSON.stringify(event));
      server.log.debug(
        { matchId, seq: event.seq, type: event.type, streamKey },
        "Published simulated event to Redis Stream"
      );
    } catch (err) {
      server.log.error(
        { err, matchId, streamKey },
        "Failed to publish simulated event to Redis Stream"
      );
    }
  }, intervalMs);

  loop.interval = interval;
  activeMatches.set(matchId, loop);

  return reply.status(202).send({
    matchId,
    speedMs: intervalMs,
    message: "Simulation started",
  });
});

server.get("/simulate/stop/:matchId", async (request, reply) => {
  const { matchId } = request.params as { matchId: string };

  const loop = activeMatches.get(matchId);
  if (!loop) {
    return reply.status(404).send({
      error: "Not Found",
      message: `No active simulation for match ${matchId}`,
    });
  }

  clearInterval(loop.interval);
  activeMatches.delete(matchId);

  return { matchId, message: "Simulation stopped" };
});

const port = Number(process.env.SIMULATOR_PORT || 3004);

async function start() {
  try {
    await server.listen({ port, host: "0.0.0.0" });
    server.log.info({ port }, "Simulator service started");
  } catch (err) {
    server.log.error(err, "Failed to start simulator service");
    process.exit(1);
  }
}

start();
