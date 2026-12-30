# PROTOTYPE, never main: a Computer Opponent

For [Prototype a Computer Opponent to test strength and speed](https://github.com/LordOfTheMeeples/FerryFrenzy/issues/10). Measured 2026-12-30 on a 12-thread desktop, Node 24.

**Open `play.html`** to play against it or watch it play. Rebuild it with `node build.mjs`. `node_modules` must hold `@lordofthemeeples/sdk` 0.6 (here a junction to LiarsDice's).

- `rules.ts`: the whole game as a real SDK Game, on the rulings of ticket 2 and the Moves of ticket 8. `check.ts` plays 600 random Matches through it.
- `engine.ts`: the whole-turn planner, the ways to choose a Manifest card, and two baselines (random, and a hand-written greedy player).
- `run.sh`, `screen.sh`, `time.ts`: duels, weight screens and timings.

## Results

One Seat against the rest, the same seed replayed from every Seat. ± is a 95 % interval over seeds. "Search" plays the round out 8 times for each card.

| One Seat | Against | Seats | Matches | Wins | Even |
|---|---|---|---|---|---|
| Width 300, search | Greedy player | 2 / 3 / 4 | 110 / 96 / 92 | 100 % each | 50 / 33 / 25 % |
| Width 300, search | Width 10 | 2 / 3 / 4 | 50 / 48 / 88 | 73 ± 12 / 64 ± 13 / 56 ± 9 % | 50 / 33 / 25 % |
| Width 10 | Width 3 | 4 | 332 | 42 ± 5 % * | 25 % |
| Width 30 | Width 10 | 4 | 432 | 36 ± 4 % * | 25 % |
| Width 100 | Width 30 | 4 | 440 | 34 ± 4 % * | 25 % |
| Width 300 | Width 100 | 4 | 292 | 34 ± 4 % | 25 % |
| Width 1,000 | Width 300 | 4 | 180 | 33 ± 5 % | 25 % |
| Card by own turn | Random card | 4 | 252 | 42 ± 5 % * | 25 % |
| Card by search | Card by own turn | 4 | 900 | 28 ± 2 % | 25 % |
| Card by search | Card by own turn | 3 | 630 | 35 ± 3 % | 33 % |
| Card by search | Card by own turn | 2 | 632 | 56 ± 3 % | 50 % |
| Search, 32 samples | Search, 8 samples | 4 | 116 | 26 ± 5 % | 25 % |
| Tuned weights | First-guess weights | 4 | about a minute on 3 processes | 35 ± 3 % * | 25 % |

\* Played before the evaluator's weights were tuned.

**Speed**, planning again at every Move, through `game.apply`, on a quiet machine, 4 Seats:

| Width | Median Move | 95th percentile | Slowest | Whole turn, median | 95th percentile |
|---|---|---|---|---|---|
| 100 | 2 ms | 10 ms | 22 ms | 20 ms | 142 ms |
| 300 | 7 ms | 39 ms | 70 ms | 59 ms | 585 ms |
| 1,000 (card by search, 16 samples) | 33 ms | 220 ms | 405 ms (480 at 2 Seats) | 314 ms | 4.3 s (7.0 at 2 Seats) |

`game.apply` with its copy runs at 1.1 to 1.6 million Moves a second, because nothing nested in the State is ever changed in place, so a copy is one shallow object.

**Rounds:** 4.0 to 4.5 between planners, 6.0 between greedy players.

**Ferries**, 4 Seats, share of wins (even is 25 %): in the 900-Match card test, Watcher 49, Hauler 26, Sprinter 13, Schooner 13. Between greedy players: Watcher 43, Sprinter 33, Hauler 23, Schooner 0.

## What didn't help

- Taking the passed card's general worth off its value: 26 ± 2 % on the simple card choice (even), and the search did worse with it (25 ± 4 %) than without (30 ± 4 %).
- More card samples than 8.

## Limits

- Not measured against people. The greedy player is weak: 33 points to the engine's 57.
- The evaluator had two short rounds of tuning at 4 Seats and width 15. One set of weights serves all four ferries, so the Schooner and Sprinter may be played below their worth.
- Timed on this desktop, not on the server.
- The engine reads the State, not a Seat View. It shuffles the hands it can't know, but it samples draws from the true deck, so it knows which 8 Passengers began face-down. After Nautical Protocol it forgets every hand.
