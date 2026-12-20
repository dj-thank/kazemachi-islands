# Shared town almanac

`core.mjs` is safe to import in an edge worker or Node: it has no imports, I/O, DOM, locale or data-file dependencies. `visit.mjs` is the optional, self-styled browser modal.

```js
import {clockAt, eventsForTown, validateCompletion} from './almanac/core.mjs'
import {createAlmanac} from './almanac/visit.mjs'
const visit = createAlmanac({
  now: () => synchronisedServerEpochMs(),
  language: () => english ? 'en' : 'ja',
  onComplete: async (receipt, event) => submitToServer(receipt),
  onClose: () => resumePlayer()
})
visit.open(townId, {title: W.short(townId)})
// visit.isOpen / visit.activeEvent / visit.close() / visit.destroy()
```

Time is Unix epoch milliseconds, never relative performance time. One game day is 1,440,000 ms, aligned to Unix epoch. Game-hour boundaries are 00, 04, 07, 12, 17, 20, 24. `clockAt()` returns fractional `hour`, integer `minute`, `fraction` of a day, `cycle`, `phase`, `phaseIndex`, bilingual `phaseLabel`, real JST `dayKey`, `phaseStart`, `phaseEnd`, and `nextDayAt`. Game phase boundaries and real JST daily reset are distinct. Pass the same server-aligned time to the world sky, HUD, events and modal.

IDs are **0 = departure harbor**, **1..500 = towns**. Region is 0 for the harbor and `ceil(townId/10)` elsewhere, preserving existing world zones. Town kind is `(townId-1)%10`. `townCulture()` adds bilingual district name, trade, local custom and host role. These are local festival roles, not invented named canonical resident IDs. Space remains owned by the existing world: obtain coordinates from `W.townInfo(t).coords`; no separate coordinate map is introduced here.

`eventsForTown(t,ms)` returns `{current,next,clock,weather}`. `eventAt(t,ms)` returns the current event. `id` is `YYYY-MM-DD/townId/phase` and repeats each game day during the same JST real day. `startsAt`/`endsAt` identify the current occurrence and are clipped to JST rollover; `next` always starts at `current.endsAt`. `collectionKey` is `YYYY-MM-DD/townId`, deliberately allowing just one shared journey mark per town per real day. All events have bilingual `title`, `story`, `instruction`, `reward`, `discovery`, `host`, `custom`, `regionName`, and `phaseLabel`; select `.ja` or `.en`. `game` is `stars`, `garden`, `weave`, `bells`, or `lantern`. Programs vary daily, region, trade, and time of day; other gatherings remain playable after collecting a town mark.

`weatherAt(t,ms)` returns `type: clear|cloud|rain|mist|wind`, `intensity` in 0..1, `windAngle` in degrees, `windSpeed` in 0..1, regional `seed`, and `until` (epoch ms). Ten neighbouring towns share weather. Weather has four-game-hour windows, clipped at JST midnight. These are art-direction parameters, not physical units.

Modal completion calls `onComplete({townId,eventId,startedAt,completedAt,solution:number[]},event)` once per submission. Return a promise; `false`, `{ok:false}` or rejection keeps the solved puzzle available for retry. Treat an authenticated duplicate as successful without awarding/counting it again. Omit the callback only for a local demonstration; the result explicitly says shared records are disconnected. The modal never writes persistent state. It has optional user-initiated synthesized audio (off by default), native modal focus containment, large keyboard/touch buttons, no time-critical motor task, and reduced-motion styling. Escape/close are held while a submission is pending; the caller should apply a bounded request timeout.

`validateCompletion(receipt,serverNow)` checks valid town, event identity at start, puzzle solution, 1.5s minimum play, 10min maximum, maximum 2min phase-end grace, 5s clock tolerance and 2min receipt freshness. On success it returns `{ok:true,townId,eventId,dayKey,collectionKey,game,reward}`. On failure `{ok:false,reason}`. It is deterministic consistency validation, **not human-play attestation**. The server must authenticate its visitor, check current local presence if required, deduplicate `collectionKey`, store contributions, aggregate the community celebration, and return durable acknowledgement. Do not trust a client-provided collection key, reward or total.

Run `node --test tests/almanac-core.mjs` from this worktree. Parent integration owns actual world/HUD wiring, server persistence, overall browser/device verification and deployment.
