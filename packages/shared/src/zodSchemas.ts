import { z } from "zod";
import { randomUUID } from "crypto";
import { SoccerEventOutcome, SoccerEventType } from "./eventTypes";

const zeroToOneNumber = z
  .number()
  .min(0, { message: "must be >= 0" })
  .max(1, { message: "must be <= 1" });

export const SoccerEventSchema = z.object({
  matchId: z.string(),
  eventId: z
    .string()
    .uuid({ message: "eventId must be a valid UUID string" }),
  seq: z
    .number()
    .int({ message: "seq must be an integer" })
    .min(1, { message: "seq must be >= 1" }),
  timestampMs: z
    .number()
    .int({ message: "timestampMs must be an integer" }),
  matchClockMs: z
    .number()
    .int({ message: "matchClockMs must be an integer" })
    .min(0, { message: "matchClockMs must be >= 0" }),
  period: z.union([z.literal(1), z.literal(2)]),
  type: z.nativeEnum(SoccerEventType),
  teamId: z.string(),
  playerId: z.string(),
  x: zeroToOneNumber,
  y: zeroToOneNumber,
  endX: zeroToOneNumber.optional(),
  endY: zeroToOneNumber.optional(),
  outcome: z.nativeEnum(SoccerEventOutcome).optional(),
  metadata: z.record(z.unknown()).optional(),
});

export type SoccerEvent = z.infer<typeof SoccerEventSchema>;

export function validateEvent(input: unknown): SoccerEvent {
  // parse() will throw a ZodError with detailed context if validation fails
  return SoccerEventSchema.parse(input);
}

export function newEventId(): string {
  return randomUUID();
}

export function nowMs(): number {
  return Date.now();
}
