## Event Schema

The canonical event schema is defined in `packages/shared` using Zod.

Core fields (non-exhaustive):

- `matchId`
- `eventId`
- `seq`
- `timestampMs`
- `matchClockMs`
- `type`
- `teamId`, `playerId`
- `x`, `y`, `endX`, `endY`
- `outcome`
- `metadata`
