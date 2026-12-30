# How Computer Opponents should think in Ferry Frenzy

Research for [#5](https://github.com/LordOfTheMeeples/FerryFrenzy/issues/5), 2026-12-30. Labels: **measured** (a throwaway script, [Method](#method)), **estimated** (reasoned from measurements), **source** (someone else's claim, linked).

## Recommendation

Prototype one engine in two layers, in this order:

1. **A whole-turn planner: beam search over one Seat's turn, scored by a hand-written evaluator.** It keeps the best few hundred part-finished turns at each step, merges states reached by different orders, and scores where the turn ends. This is where the strength is: widening the beam from 8 to 100 took one Seat of four from an even 25 % of wins to 57 %, and 100 to 300 took it to 34 % (measured).
2. **A sampled round search for the Manifest card, on top of it.** For each card in hand, sample the other Seats' cards from what is known, play the round out with narrow planners, and average the result; drop weak cards early. This is Guards of Atlantis II's Advanced approach. My crude version gained only about 5 points at 4 Seats and nothing at 2, so it must earn its place against "pick the card whose own turn plans best".

**Don't prototype information-set tree search (ISMCTS) or random playouts first.** The hard part is the length of a turn, not hidden information, and a tree over single steps spends its budget inside the current turn. Revisit only if the two layers stall.

Two conditions matter more than the choice of search:

- **Speed of applying a step.** The planner needs about 26,000 applied steps for a 300-wide plan. The test core did about a million a second. GoA2's documented rate is nearer 40,000, which would make that plan take over half a second. Design the State to copy cheaply from the start.
- **The evaluator.** Every number here uses first-guess weights.

## How big a turn is

Measured on random mid-Match positions with all four ferries. Passenger draws (Refresh, and a Token for four more cards) are left out, so these are low.

| | Lower quartile | Median | Upper end |
|---|---|---|---|
| Distinct states reachable in one turn (29 positions) | 36,000 | 2.1 million | over 6 million, the cap, in 10 of 29 |
| The same, ignoring points, Tokens and Orders left | | 0.8 million | |
| Different step sequences (estimated by random probing) | | about 4 × 10⁸ | about 6 × 10¹² (90th percentile) |

- Merging equivalent orders cuts hundreds of millions of sequences to millions of states: essential, but not enough to search everything.
- Low cards (#1 to #5) are far smaller (median 160,000 states) than #6 to #12 (median 5.8 million).
- **Turns run longer than the printed Orders suggest.** Planned turns had a median of 11 to 12 steps, a 90th percentile of 20, and a maximum of 52. Tokens buy Orders one for one, and dropping a face-down Passenger can return 2 Tokens for 1 Order, so good turns chain.
- **Refresh** adds up to 64, 120 or 128 discard sets (#10, #11, #12; arithmetic for 7 cards), each with a random refill. Don't enumerate these: discard the least useful cards, and sample a few refills.

### Ways to cut it down

| Way | Finding |
|---|---|
| Merge states reached by different orders | Keep. The basis of everything below. |
| Beam search | Keep. See the table below. |
| Drop a state another beats on points, Tokens and Orders alike | Small gain, about free. Must compare all three: collapsing them into one score lost good plans. |
| Spend Orders before Tokens | Keep: Orders are lost at the end of the turn, Tokens aren't. Built into all counts above. |
| Whole voyages ("sail to X") as one step | No gain as I built it: worse than single steps at every width. Not ruled out. |

Beam quality, against the best plan any variant found (149 positions, evaluator points, roughly Victory Points; the reference is not a proven optimum). Times were taken with six processes running:

| Beam width | Average shortfall | Found the best | Median time | 95th percentile |
|---|---|---|---|---|
| 10 | 3.0 | 11 % | 1 ms | 4 ms |
| 30 | 2.3 | 17 % | 4 ms | 11 ms |
| 100 | 1.3 | 30 % | 18 ms | 42 ms |
| 300 | 0.6 | 43 % | 62 ms | 167 ms |
| 1,200 | 0.1 | 83 % | not timed | not timed |

In a separate run with four processes, width 1,000 took 148 ms at the median and 484 ms at worst over 16 positions. So a width near 1,000 fits the 1 s target on a fast core.

### If each step is its own Move

`decide` is stateless, so it plans again at every step. Measured, replanning did not hurt: at widths 300 and 1,000 the finished turn was never worth less than the first plan, and slightly more on average. It costs more: at width 300 a whole turn's planning took 219 ms at the median and 1.6 s at the 95th percentile; at 1,000, 765 ms and 9 s. Each single decision still fits 1 s.

## Choosing the Manifest card

- **Hands are nearly open, by arithmetic.** At every Seat count the deal uses every Manifest card left after setup (2 Seats: 6 cards, 3 each; 3 Seats: 6, 2 each; 4 Seats: 8, 2 each). So with 2 Seats each Seat knows the other's hand from the start. With 3 there are at most 6 possible deals of the unseen cards, and with 4 at most 90. Every played card is then passed in the open.
- **It shrinks fast.** With 4 Seats, the other Seats' cards not yet placed averaged 6.0 in round 1, 3.4 in round 3 and 2.2 in round 5 (measured, leaving out Matches after Nautical Protocol, which passes a card face down). Deduction from the full deck would do better.
- **The joint choice is small:** at most 16, 27 or 81 card combinations at 2, 3 or 4 Seats. The cost is in playing each round out: about 0.6 ms at width 3 and 1.9 ms at width 8 (measured).
- **Turn order** needs no special term: playing the round out in card order shows who reaches a Passenger or the Orca first.
- **Passing the card on does need a term**, since it matters only next round: subtract what the card is worth to the next Seat, more if that Seat leads. The test engine had no such term, which may be why its card search gained so little. This is the first thing to try.
- **What to maximise:** the Seat's own evaluation less the others', weighted toward the leader, plus a bonus for winning when a Seat reaches 50.
- **Guessing the others' cards:** weight each by how well that Seat's own turn would go with it, as GoA2 does. At 2 Seats, solving the 4 × 4 table for a mixed strategy is possible and worth one test.

## Search options against the platform's limits

The limits: [`decide` is a pure function of the Seat View, with budgets in work units and about 1 s for a top decision](https://github.com/LordOfTheMeeples/Platform/blob/main/docs/spec/computer-opponents.md).

| Option | Fit | Verdict |
|---|---|---|
| Evaluator with beam search | Deterministic; the budget is steps applied | **Prototype first** |
| Sampled rounds for the card | The budget is rounds played out; the samples come from `rng` | **Prototype second** |
| Random playouts | About 330,000 random turns a second, but a random turn wastes most of its Orders | Reject. Play out with narrow planners instead |
| ISMCTS | About 4 options a step on random turns and 11 or more steps a turn, so one round of 4 Seats is over 40 levels deep, with Passenger draws between turns | Not first |
| Regret matching (GoA2's Expert) | Proven for two sides with opposed interests; 3 or 4 Seats for themselves are not that | Only at 2 Seats, if at all |

What the literature says:

- ISMCTS helps where deep search or not knowing the hidden state matters. Where the branching is large and those effects are weak, it was [only level with simply sampling the hidden cards](https://eprints.whiterose.ac.uk/75048/1/CowlingPowleyWhitehouse2012.pdf) (source: Cowling, Powley and Whitehouse 2012, on Dou Di Zhu). Ferry Frenzy has little hidden and a long turn, so I expect the second case (estimated).
- For games of many actions a turn, searching whole-turn plans [beat every tree search tested, by more as turns got longer](https://lup.lub.lu.se/record/c9df9472-81f7-4873-b5f4-eba203d44526) (source: abstract of Justesen and others 2018, on Hero Academy). Their method evolves plans; it is the fallback if beams stall.
- Convergence of tree search with simultaneous choices is [proven for two-player zero-sum games, and the usual UCB selection does not converge](https://proceedings.neurips.cc/paper_files/paper/2013/file/1579779b98ce9edb98dd85606f2c119d-Paper.pdf) (source: Lisý and others 2013).
- With 3 or more players, tree search did best when [each player was assumed to maximise its own result](https://dke.maastrichtuniversity.nl/m.winands/documents/Multi_Overview.pdf) in most games tested, rather than all ganging up on the searcher (source: Nijssen and Winands). Model the other Seats that way.
- Dropping weak candidates in rounds under a fixed budget is [close to the best possible](https://proceedings.mlr.press/v28/karnin13.html) (source: abstract of Karnin and others 2013). GoA2's `sampledBest` does this.

## What carries over from Guards of Atlantis II

Read at commit `c3e5427`: [`engine/`](https://github.com/LordOfTheMeeples/GuardsOfAtlantisII/tree/main/packages/goa2/engine), [`selfplay/`](https://github.com/LordOfTheMeeples/GuardsOfAtlantisII/tree/main/selfplay) and its [Expert study](https://github.com/LordOfTheMeeples/GuardsOfAtlantisII/blob/main/docs/GoA2/expert-optimization-2026-11.md). The `lab/` folder is untracked there.

**Carries over**
- The shape: rebuild a State from the Seat View (`determinise.ts`), search on it, score with one evaluator, and keep all tuning in `settings.ts`.
- `search.ts` has no GoA2 in it: `sampledBest`, `softmax` and `draw` can be copied.
- Difficulties as settings, with named Leaks as switches. Natural Leaks here: narrow beam, ignoring turn order, ignoring who gets the passed card, hoarding Tokens, not counting cards, ignoring the 50-point clock.
- A second budget in steps applied, so slow positions can't overrun.
- Its lessons (source: the study): looking to the end of the round beat stopping at the turn, but looking into the next round lost; doubling the card search's budget gained nothing; terms that count more as the Match nears its end helped; fitted weights worked best at half strength.

**Doesn't carry over**
- Listing every option for an action: a GoA2 action is one choice, and a turn here is a chain of 11 or more. The planner is new work.
- Its two-team, zero-sum evaluator and regret matching.
- "Moves draw nothing": here Refresh, refills and Events do, so the search must pass its own `rng` and average.
- Its 15 s Expert allowance, unless the owner grants it here too.

Modern Art's plan ([spec, section 8](https://github.com/LordOfTheMeeples/ModernArt/blob/main/docs/spec.md)) is closer on two points: every Seat plays for itself, and its yardstick is one Seat of a rung against three of the rung below, passing at 40 % over 200 Matches.

## Measuring strength and keeping runs fast

- **The unit is a seed set:** one Seat of the new engine against the old in the others, the same seed and ferries, replayed with the new engine in each Seat in turn. Score the share of wins; an even engine gets 25 % at 4 Seats and 50 % at 2.
- **How many:** the spread of a 4-Match set was about 0.2 (measured). So about 100 sets (400 Matches) detect 5 points, and 25 sets detect 10 (estimated: one-sided 5 % test, 80 % power). Ladder rungs can be far apart and need fewer; tuning needs the 400.
- **Matches are short:** about 5 rounds between strong planners at every Seat count (measured, first-guess rules core and weights).
- **Time:** the test core played a 4-Seat Match in 50 ms at width 8 and about 0.8 s at width 100, planning once a turn. At width 300 with replanning at every step I estimate 5 to 10 s, so 400 Matches take about 5 to 10 minutes on 8 workers.
- **Keep it fast:** screen on 25 sets, confirm on fresh seeds; run separate processes, one fewer than the cores; bound by work and never time, so load can't change a Move; time decisions in a separate quiet pass, as GoA2 does.
- **Also check** each ferry's win rate and each Seat count apart, 100 % legal Moves, and 99 % against random Moves.

### Match results behind the recommendation

All measured, each batch about a minute; ± is a 95 % interval over seed sets. "Greedy" picks the card whose own turn plans best; "sampled" plays rounds out.

| One Seat | Against | Seats | Matches | Wins | Even |
|---|---|---|---|---|---|
| Width 100 | Width 8 | 4 | 992 | 57 % ± 3 | 25 % |
| Width 100 | Width 8 | 2 | 280 | 80 % ± 4 | 50 % |
| Width 300 | Width 100 | 4 | 216 | 34 % ± 5 | 25 % |
| Greedy card | Random card | 4 | 972 | 48 % ± 3 | 25 % |
| Random card | Greedy card | 4 | 744 | 9 % ± 2 | 25 % |
| Sampled card, 8 samples | Greedy card | 4 | 768 | 30 % ± 3 | 25 % |
| Sampled card, 30 samples | Greedy card | 4 | 160 | 30 % ± 6 | 25 % |
| Sampled card, 8 samples | Greedy card | 2 | 534 | 48 % ± 4 | 50 % |
| Sampled card, 8 samples, all at width 100 | Greedy card | 4 | 220 | 29 % ± 5 | 25 % |

The sampled search took a median of 63 ms at 8 samples and 238 ms at 30, on a loaded machine.

## Questions this raises

1. **May the engine plan on its own compact turn model?** The platform expects a search to play through `game.apply`. If that is too slow, the engine needs a second, faster copy of the turn rules, held to the real ones by a test. Better to make the State compact first and measure.
2. **One Move a step, or a whole turn?** ([#8](https://github.com/LordOfTheMeeples/FerryFrenzy/issues/8)) Either works for the engine. Step Moves cost more time in total and may need a budget that shrinks through the turn.
3. **Is a 5-round Match what the designer sees?** If people take 8 or more, either the test core is wrong or strong play is much faster than expected. It affects how much Upgrades are worth.

## Method

One JavaScript rules core (about 200 lines) on Node 24, up to 10 processes on 12 threads. It covers the four ferries, all 48 Passengers, the 12 Manifest cards and the 12 Events, transcribed by eye from the component sheets. It was not checked against the designer's play and is not kept in the repo.

Rules assumed, all for [the rules ticket](https://github.com/LordOfTheMeeples/FerryFrenzy/issues/2) to settle:
- A face-down Passenger takes 1 space whatever its face says.
- A Passenger's Upgrade icon still costs Tokens.
- Leaving the Orca costs a Token only if the ferry sailed into it this turn.
- The Sprinter's second space must follow at once.
- The Hauler's one-Order load or unload ends when it does anything else.

Simplified: ferries start at Victoria or Anacortes at random; Refresh happens first or not at all; the Token for four more Passengers is never used; Repairs upgrades the first track open; Nautical Protocol passes at random.

Not verified: speed on the server's cores, speed through the platform's `game.apply`, and strength against people. I read only the abstracts of Justesen and Karnin.

## Check on fresh seeds

Three match-ups replayed afterwards on seeds not used above (4 Seats, even is 25 %):

| One Seat | Against | Matches | Wins | Reported above |
|---|---|---|---|---|
| Width 100 | Width 8 | 756 | 55 % | 57 % ± 3 |
| Width 300 | Width 100 | 184 | 34 % | 34 % ± 5 |
| Sampled card, 8 samples | Greedy card | 388 | 24 % ± 4 | 30 % ± 3 |

The planner's gains hold. **The sampled card search's gain did not repeat**: treat it as unproven. The two batches together give about 28 %.

The test code is kept beside this file, in [computer-opponents-scripts](computer-opponents-scripts/): `ff.mjs` is the rules core, `e3.mjs` plays the match-ups.
