# Ferry Frenzy: implementation spec

Ferry Frenzy, a board game by Erik Gravunder ("the designer"), a friend of the owner, as a Game for Lord of the Meeples, built in this repo on the published Game SDK (`@lordofthemeeples/sdk`, **0.7.0 or later**), as one package, as Liar's Dice is. Words such as Seat, Move, Pending Decision, Seat View, Match Event, Checkpoint and Computer Opponent are the platform's ([its CONTEXT.md](https://github.com/LordOfTheMeeples/Platform/blob/main/CONTEXT.md)); this Game's own words are in [`CONTEXT.md`](../CONTEXT.md). The platform's [authoring docs](https://github.com/LordOfTheMeeples/Platform/tree/main/docs/authoring) say how each member of the Contract works.

**Sources.** The designer's rules, player aid and components are in [`source/`](source/). What is printed on them is transcribed and checked in [`cards.json`](cards.json), [`ferries.json`](ferries.json) and [`map.json`](map.json). The decisions behind this spec are on [the map](https://github.com/LordOfTheMeeples/FerryFrenzy/issues/1) and its tickets.

**How to read it.** §1 to §3 are the game as the rulebook has it, with rule IDs (`R-…`). §4 is every ruling where the sources are silent or disagree (`RULING-n`). §5 on is how it lands on the platform. §12 is the build order and §13 the acceptance tests. Where this spec and the rulebook disagree, §4 says why; anything else is a bug in the spec.

**Rulings marked † are our assumptions.** The designer has confirmed none of them. Nothing waits for him: what he corrects is changed afterwards.

---

## 1. Scope

- **2, 3 or 4 Seats**, every Seat for itself. A new Lobby opens at 4.
- **The whole printed game**: all four ferries, all 12 Event cards, any mix of Players and Computer Opponents.
- **Computer Opponents** at the platform's five Difficulties (§9).
- **A Game client** that plays well on a desktop, a tablet and a phone (§10), with our own art (§11).
- **The design may be rebalanced**, so card, ferry and map values live in data, never in the rules' code.
- **Out of scope:** variants, house rules and a shorter Match; Styles beyond Balanced; balance reports for the designer; commissioned art.

## 2. Components

The data files are the full lists. This section is what they add up to.

### 2.1 Manifest cards: 12

| Card | Orders | Upgrades | Tokens | Cost | Moves the Orca | Refresh up to |
|---|---|---|---|---|---|---|
| 1 | 2 | 3 | | | | |
| 2 | 3 | 2 | | | | |
| 3 | 3 | 1 | 1 | | | |
| 4 | 4 | 1 | | | | |
| 5 | 3 | 1 | 2 | | | |
| 6 | 4 | | 4 | | | |
| 7 | 5 | | 3 | | | |
| 8 | 6 | | 2 | | | |
| 9 | 6 | | 1 | | yes | |
| 10 | 5 | | | | yes | 3 |
| 11 | 5 | | | 1 Token | yes | 5 |
| 12 | 6 | | | 1 Token | yes | 7 |

### 2.2 Event cards: 12, of 10 kinds

| Event | Copies | What it does this round |
|---|---|---|
| Legendary Lopez, San Juan Supremacy, Saintly Shaw, Orcas Oasis | 1 each | +1 point for each Passenger loaded or unloaded at that island |
| Pod Sighting | 1 | +2 points on the Orca bonus; 3 Passengers are added to the Mainland Terminal at once |
| Ahead of Schedule | 1 | +2 Orders each turn; every Seat gains 2 Tokens at once |
| State Funding | 1 | +1 Order each turn; every Seat gains 3 Tokens at once |
| Repairs | 2 | every Seat takes one Upgrade at once, free |
| Heading Home | 2 | +2 points for each face-down Passenger loaded |
| Nautical Protocol | 1 | every Seat passes its highest or lowest Manifest card to its right, face-down, at once |

### 2.3 Passengers: 48

All different: 24 from Canada, 24 from the USA, 6 from each for every island. 8 take no slot, 33 take one, 7 take two. 8 give an Upgrade, 5 an extra Order, 4 a point and 5 a Token at the Orca.

**The back** shows only the country it is from, called its **flag**. Face-down, it goes to that country's Mainland space for 2 points or 2 Tokens.

### 2.4 Ferries: 4

| Ferry | Colour | Starts with | Ability | Extra Orders (cost) | Capacity (cost) | Orca points (cost) |
|---|---|---|---|---|---|---|
| Salvaged Schooner | yellow | 3 Tokens, card 1 | 2 points for each Upgrade | 0, 1 (1), 2 (2), 3 (3) | 2, 3 (1), 4 (2), 5 (3) | 2, 3 (1), 4 (2), 5 (3) |
| Whale Watcher | blue | 3 Tokens, card 9 | never pays a Token to leave the Orca space | 0, 1 (2), 2 (3), 3 (4) | always 3 | 3, 4 (2), 5 (3), 6 (4) |
| Harbor Hauler | red | 1 Token, card 4 | loads, or unloads, any number at a Mainland space for one Order | 0, 1 (2) | 4, 5 (2), 6 (3), 7 (4) | 2, 3 (2) |
| Salish Sprinter | green | 1 Token, card 7 | sails up to 2 spaces for one Order | 0, 1 (2), 2 (3) | 2, 3 (2), 4 (3) | 3, 4 (2), 5 (3) |

In place of a capacity track, the Whale Watcher has **Orca Tokens**: 1, 2 (2), 3 (3).

### 2.5 The map

10 spaces: Victoria and Anacortes (Mainland), San Juan, Orcas, Shaw and Lopez (islands), and four of open water. 12 connections, sailed both ways. The Orca starts at San Juan and may never be at Victoria or Anacortes.

Loading a face-down Passenger pays at once, by its flag: Lopez, Canada, 1 point. Orcas, USA, 1 point. San Juan, USA, 1 Token. Shaw, either, 1 Token.

**"Orcas" is an island; "the Orca" is the whale.** Every text in the Game keeps them apart.

## 3. The rules

### Setup

- **R-SETUP-1** Each Seat has a different ferry, and takes its starting Tokens and Manifest card. Score 0. Every Upgrade track starts on its first step.
- **R-SETUP-2** Take out Manifest cards: 3, 6, 8 and 11 with 2 Seats; 6, 8 and 11 with 3; none with 4. Deal the rest: 3 to each Seat with 2 Seats, 2 to each with 3 or 4. Every card left in is dealt, so each hand is **4 cards with 2 Seats, 3 with 3 or 4**.
- **R-SETUP-3** Shuffle the Events. Shuffle all 48 Passengers together. Put 2 face-down at each island, then 7 face-up at the Mainland Terminal.
- **R-SETUP-4** The Orca starts at San Juan.
- **R-SETUP-5** Every Seat shows its highest Manifest card. From the highest down, each Seat places its ferry on any space. The shown cards go back to their hands.

### Rounds

- **Left and right** go round the table: the Seat on the left is the next Seat number, after the last the first.
- **R-ROUND-1** Turn up an Event and carry it out. Not in the first round.
- **R-ROUND-2** Every Seat chooses one Manifest card from its hand, in secret, at the same time.
- **R-ROUND-3** All are turned up together. Seats take their turns from the highest card down.
- **R-ROUND-4** At the end of each turn, if fewer than 7 Passengers are at the Mainland Terminal, fill it up to 7.
- **R-ROUND-5** After the last turn, each played card passes to the Seat on the left, into its hand.
- **R-ROUND-6** Then, if any Seat has 50 points or more, the Match ends. Otherwise the next round starts.

### A turn

- **R-TURN-1** The turn has the card's icons: Orders, Upgrades, Tokens, an Orca move, a Refresh. The Seat uses them in any order, may split and mix them, and may leave any unused. What is unused is lost at the end of the turn.
- **R-TURN-2** Orders for the turn: the card's, plus the ferry's Extra Orders, plus the Event's.
- **R-TURN-3** **One Order** does one of: a sail to a neighbouring space; one load; one unload.
- **R-TURN-4** **A Token** may be spent at any time in the turn as an Order, or to add 4 Passengers to the Mainland Terminal. Tokens also pay for Upgrades. There is no limit on holding them.
- **R-TURN-5** **Discharge.** Once a turn, a Seat with at least 1 point may discard a Passenger aboard and lose 1 point. It costs no Order.

### Loading and unloading

- **R-LOAD-1** At Victoria a ferry loads face-up Passengers from Canada, at Anacortes from the USA.
- **R-LOAD-2** At an island a ferry loads face-down Passengers of that island's terminal. They stay face-down. The island's loading bonus (§2.5) is paid at once.
- **R-LOAD-3** The Passengers aboard may never take more slots than the ferry's capacity. A Passenger that takes no slot can be loaded on a full ferry.
- **R-UNLOAD-1** A face-up Passenger is unloaded at the island on its front. The Seat gains its points, Tokens, Order and Upgrade. The Passenger is turned face-down and waits at that island. Any ferry there may load it, even in the same turn.
- **R-UNLOAD-2** A face-down Passenger is unloaded at Victoria (Canada) or Anacortes (USA), for 2 points or 2 Tokens. It is discarded.

### The Orca

- **R-ORCA-1** A ferry that sails into the Orca space must stop, and gains its **Orca bonus**: its ferry's Orca points, the Whale Watcher's Orca Tokens, 1 point or 1 Token for each face-up Passenger aboard that says so, and Pod Sighting's 2 points. Once a turn.
- **R-ORCA-2** The Orca coming to a ferry, or a ferry starting its turn there, gives nothing.
- **R-ORCA-3** Leaving the Orca space costs 1 Token on top of the Order, but not for a ferry that started its turn there (RULING-2), and never for the Whale Watcher.
- **R-ORCA-4** An Orca move puts the Orca on any space but Victoria and Anacortes.

### Upgrades

- **R-UP-1** An Upgrade moves one track up one step, and costs that step's Tokens. It works at once.
- **R-UP-2** One track may be upgraded more than once in a turn. A track at its top can't be upgraded.
- **R-UP-3** The Salvaged Schooner gains 2 points for every step.

### Refresh

- **R-REFRESH-1** Discard up to the card's number of Passengers from the Mainland Terminal, then fill it up to 7. All in one go, once a turn.

### The end

- **R-END-1** The most points wins. A tie goes to the most Tokens. If those are level too, the win is shared.

## 4. Rulings

Numbers 1 to 18 are those of [Settle the rules that are silent or disagree](https://github.com/LordOfTheMeeples/FerryFrenzy/issues/2). They are never renumbered.

**The Orca**

- **RULING-1 †** The Orca may be moved to a space with or without ferries, or left where it is. The player aid's "empty space" is not followed.
- **RULING-2 †** A ferry leaves for free only if it has been on the Orca space since its turn began. If its own Seat moved the Orca onto it this turn, leaving costs the Token. Once the Orca has been moved away, leaving is free.
- **RULING-3 †** A ferry that starts its turn on the Orca may leave and come back for the bonus. Leaving again then costs the Token. The Salish Sprinter can leave and come back with one Order.
- **RULING-4 †** A ferry may be placed on the Orca at setup. It gains nothing, and its first turn counts as starting there.
- **RULING-5 †** Every part of the Orca bonus is paid on the first entry of the turn only. A Passenger loaded after it pays nothing on a second entry.

**Passengers**

- **RULING-6 †** A face-down Passenger takes 1 slot and has no effects, whatever its front says. Nobody may look at its front.
- **RULING-7 †** Filling up to 7 only adds cards. A Token adds 4 on top of what is there. When a card is needed and the deck is empty, the discards are shuffled into a new deck. If there are still too few, add what there is. With no cards in either, the Token can't be spent this way.

**Ferries**

- **RULING-8 †** The Salish Sprinter's two spaces are one move. Nothing can be done between them, and an unused second space is lost.
- **RULING-9 †** A Token spent as an Order is a full Order: 2 spaces for the Salish Sprinter, a whole Mainland batch for the Harbor Hauler.
- **RULING-10 †** The Harbor Hauler's Order is one batch, of loads or of unloads. Doing anything else ends it. The 2 points or 2 Tokens is chosen for each face-down Passenger separately.

**Upgrades and Manifest cards**

- **RULING-11 †** A Manifest card's Upgrades may be spread over the turn. A Passenger's Upgrade is used as it is unloaded, or lost.
- **RULING-12 †** An Extra Orders Upgrade gives its Order in the same turn.
- **RULING-13 †** The Repairs Upgrade is free, one step on one track, and gives the Salvaged Schooner its 2 points. All Seats choose at once.
- **RULING-14 †** Cards 11 and 12 can be chosen only with a Token in hand. The Token is paid as the Seat's turn starts. *A Seat always has another card: hands are 3 or 4 cards when choosing, and only two cards cost a Token.*

**Events and the end**

- **RULING-15 †** Event bonuses add to the printed island bonuses. Unloading a Passenger and then loading it again at the same island scores an island Event twice.
- **RULING-16 †** Only the scores at the end of a round end the Match. Reaching 50 and dropping back below does not.
- **RULING-17 †** Each Upgrade track has one marker, starting on the first step.

**Leaving a Match**

- **RULING-18** There is no Concede. A Player who leaves drops out, and a Computer Opponent takes the Seat ([the platform's ADR 0011](https://github.com/LordOfTheMeeples/Platform/blob/main/docs/adr/0011-a-player-leaves-a-match-only-by-dropping-out.md)). The Game does nothing for it.

**Number 19 is not used.** It covered a Seat holding only cards 11 and 12 with no Token, which can't happen (RULING-14).

**What is open and what is hidden**

- **RULING-20 †** Both discard piles are open to everyone, fronts included. A face-down Passenger discarded in a turn stays face-down until that turn ends. If the deck runs out before then, it is shuffled in unseen.
- **RULING-21** Other Seats' hands show only backs, and nothing marks a card a Player has seen. In Nautical Protocol only the giver and the receiver know the card; the rest are not told whether it was the highest or the lowest.
- **RULING-22** Both decks show how many cards are left. The Passenger deck also shows the flag of its top card, as a real deck does.
- **RULING-23** Of several face-down Passengers with one flag, a load takes the one that has waited there longest, and an unload or discharge the one aboard longest. Only the flags differ on the table, so the Game chooses without saying which.

**The end, told and placed**

- **RULING-24** Played cards don't pass left in the last round. It would change nothing.
- **RULING-25** Tokens break ties for every place, not only the first. Seats level on both share a place.
- **RULING-26** The last round is announced as soon as it is certain: when a turn ends with a Seat that has finished its turn this round on 50 points or more. Nothing can lower its score after that. A Seat that reached 50 from Repairs and has yet to take its turn doesn't count, since it could still discharge.

**Read as settled by the sources**

- The starting cards of ferries nobody picked stay in the Manifest deck.
- Nautical Protocol: each Seat picks before it sees what it receives.
- When an Event is needed and the Event deck is empty, the used Events are shuffled into a new one.
- Pod Sighting says "once per round" where everything else says once per turn. With one turn each a round they are the same.

## 5. On the platform: the Game

### 5.1 Identity

- `id: 'ferry-frenzy'`, `name: 'Ferry Frenzy'`, `seatCounts: [2, 3, 4]`, `defaultSeatCount: 4`.
- **No options**, one preset, "Standard".
- **`seatOptions`**: one field, `ferry`, with the four ferries and **Any**, dealt at random at Start. `offered` leaves out the ferries other Seats have picked.
- **`computerOpponents`**: §9.
- **The shelf:**
  - Tagline: "Race rival ferries around the San Juan Islands"
  - Blurb: "Carry Passengers between the islands and the Mainland, upgrade your ferry, and chase the Orca for points. Choose each Manifest card with care: once played, it goes to the Player on your left. The Match ends after the round in which someone reaches 50 points. Designed by Erik Gravunder."
  - The credit needs his yes before the first deploy, since every deploy is public. Without it, the last sentence is left out.
  - Seats: "2 to 4 Seats". Play time: "45–60 min".
  - Images: §11.

### 5.2 Data in the rules

`src/rules/data.ts` holds the cards, ferries and map the rules read, typed. A test holds it equal to `docs/*.json` (AT-37). **The words on screen are ours where the print has a slip**, each listed in one table in `data.ts`, which the test reads:

| Printed | On screen |
|---|---|
| Nautical Protocal | Nautical Protocol |
| All players gets, All Players gets | All players get |
| max once per round limit still applies | max once per turn limit still applies |

Everything else on a card, the flavour lines included, is as printed.

### 5.3 The State

Plain lists of short ids; details are looked up in the data.

**The State must be cheap to copy.** `copy` is shallow, one new object, and gives over a million Moves a second. So `apply` **replaces every nested list or object it changes and never changes one in place**. The SDK's deck does change in place, so the rules copy a deck before drawing from it.

```ts
type SpaceId = string;     // 'victoria', 'water-east', …
type PassengerId = string; // 'kayak-gang', …
type Flag = 'canada' | 'usa';
type ManifestCard = number; // 1 to 12
type TrackId = string;     // 'orders', 'capacity', 'orca-vp', 'orca-tokens'

interface SeatState {
  ferry: FerryId;
  space: SpaceId | null;          // null until placed
  points: number;
  tokens: number;
  tracks: readonly number[];      // the step each of its three tracks is on
  aboard: readonly { id: PassengerId; faceDown: boolean }[]; // in the order loaded
  hand: readonly ManifestCard[];  // always sorted, so its order tells nothing
  played: ManifestCard | null;
  seen: readonly { card: ManifestCard; at: readonly number[] }[]; // cards this Seat has openly seen, and where they may be
  under: readonly (number | null)[]; // for each other Seat, the highest card it showed at setup, while that still limits its hand
  from: { orca: number; passengers: number; upgrades: number; discharges: number }; // adds up to points
  unloaded: number;               // Passengers unloaded, face-up and face-down
}

interface TurnState {
  orders: number;
  upgrades: number;
  orcaMove: boolean;
  refresh: number;                // up to how many; 0 once used
  orcaBonusUsed: boolean;
  discharged: boolean;
  leavesFree: boolean;            // on the Orca space since the turn began
  batch: 'load' | 'unload' | null; // the Harbor Hauler's
  hiddenDiscards: readonly PassengerId[]; // discarded face-down this turn (RULING-20)
  startPoints: number;            // for the turn's closing total
  startTokens: number;
}

interface FerryFrenzyState {
  round: number;                  // from 1
  phase: 'place' | 'pass' | 'repair' | 'choose' | 'turn' | 'over';
  orca: SpaceId;
  event: EventId | null;
  eventDeck: Deck<EventId>;
  eventDiscard: readonly EventId[];
  passengerDeck: Deck<PassengerId>; // its top card always placed, known to no Seat (RULING-22)
  passengerDiscard: readonly PassengerId[];
  mainland: readonly PassengerId[];
  islands: Record<IslandId, readonly PassengerId[]>; // face-down, longest waiting first
  order: readonly number[];       // Seats in turn order, or in placing order
  acting: number;                 // index into order
  chosen: readonly (ManifestCard | TrackId | 'highest' | 'lowest' | null)[]; // within one collected step only
  turn: TurnState | null;
  seats: readonly SeatState[];
  lastRound: boolean;
  rounds: readonly { event: EventId | null; points: readonly number[] }[]; // finished rounds
}
```

**The Passenger deck's top card.** The SDK's deck draws as needed. To show the top card's flag, each step that draws also places the next top card (`lookAtTop(deck, 1, [], random)`). A deck left empty stays empty until a card is needed.

**`seen`** starts with every ferry's starting card and the highest card each Seat showed. A played card is seen by all, and followed as it passes left. After Nautical Protocol, a card seen with a Seat may be with it or with the Seat on its right, so both are listed. Three cases are certain: a card the viewer gave, a card it received, and, when the Seat on the right is the viewer itself, a card it did not receive, which is still with the giver.

**`under`** keeps what a shown highest card proves: every card that Seat was dealt is lower. It holds for the cards of that hand not yet seen, until Nautical Protocol, which clears it.

### 5.4 Pending Decisions and Moves

| Phase | Who | Templates |
|---|---|---|
| `place` | the next Seat to place | `{ kind: 'place', space: { oneOf: all 10 } }` |
| `pass` | every Seat, collected | `{ kind: 'pass', which: { oneOf: ['highest', 'lowest'] } }` |
| `repair` | every Seat with a track not full, collected | `{ kind: 'repair', track: { oneOf: tracks not full } }` |
| `choose` | every Seat, collected | `{ kind: 'choose', card: { oneOf: cards in hand it can pay for } }` |
| `turn` | the acting Seat | below |
| `over` | nobody | |

If every track of every Seat is full, Repairs asks nobody and the round goes on to `choose`.

**A turn.** Each Move is one whole step. Each template is there only when it can be done now.

| Move | Fields | Costs |
|---|---|---|
| `sail` | `to`: a space one sail away | 1 Order, and 1 Token to leave the Orca space where R-ORCA-3 asks it |
| `load` | `passenger`: the id of a face-up one, or a flag for a face-down one | 1 Order; none inside a Mainland batch |
| `unload` | `passenger`, as above; `take`: `'rewards'` for a face-up one; a track or `'no-upgrade'` for one that gives an Upgrade; `'points'` or `'tokens'` for a face-down one | 1 Order; none inside a Mainland batch; the Upgrade's Tokens |
| `upgrade` | `track` | one of the card's Upgrades, and its Tokens |
| `orca` | `to`: any space but Victoria, Anacortes and where it is | the card's Orca move |
| `refresh` | `discard: { someOf: the Mainland Terminal, min, max }`; `max` is the card's number or all there are; `min` is 0 if the terminal has room and a card can be drawn, otherwise 1 | the card's Refresh |
| `call` | none | 1 Token |
| `discharge` | `passenger`, as above | 1 point, once a turn |
| `end-turn` | none | |

- **A face-down Passenger is always named by its flag.** Its id would tell its front.
- **Orders go first**, then a Token for each Order short. Nothing is lost by this, since unused Orders vanish and Tokens don't.
- **A Token paying for an unload's Order** is spent before its Upgrade is priced.
- **The Salish Sprinter's `sail`** names only where it ends: one or two spaces away, or its own space when it is the Orca space and the bonus is unused. Never through the Orca space. Every two-space sail on this map has one route (checked against `map.json`; AT-37 keeps checking it).
- **A Mainland batch** ends with any other kind of Move, and when loading turns to unloading.
- **`end-turn` is always pressed**, even with nothing left to do.

There is no `moveProblem`: the templates say everything.

### 5.5 Applying Moves

- **`setup`**: as R-SETUP, from `random`; reports it (§7.1). The highest cards shown are the highest in each hand.
- **`place`**: the ferry goes there. After the last, round 1 starts at `choose`.
- **Starting a round** (from round 2): draw the Event. Its Tokens and Passengers arrive at once. Then `pass` for Nautical Protocol, `repair` for Repairs, otherwise `choose`.
- **`pass`, `repair`, `choose`**: `apply` notes each Seat's answer in `chosen`; **`resolve`** does them together. The host calls both in one step, so no Seat View ever holds an answer.
- **Starting a turn**: Orders by R-TURN-2; pay the Token for cards 11 and 12; gain the card's Tokens. `leavesFree` is whether the ferry is on the Orca space.
- **Paying an Order**: one function, for an Order, a Token, or nothing in a batch.
- **Entering the Orca space**: by `sail` only. `leavesFree` becomes false. If the bonus is unused, pay all of it, to `from.orca`.
- **`orca`**: moved onto the Seat's own ferry, leaving is not free (RULING-2). Moved off it, there is nothing to leave.
- **`end-turn`**: fill the Mainland Terminal; turn up `hiddenDiscards`; report the totals; decide the last round (RULING-26). Then the next turn, or the end of the round: note the round's scores; end the Match (R-ROUND-6) or pass the played cards left and start the next round.
- **Drawing Passengers**: one function, which shuffles the discards in when the deck is empty, `hiddenDiscards` included.

Each rule is one small function over the State, so the tests name them and the Computer Opponents reuse them.

### 5.6 Results and progress

- **`result`**, once `over`: `outcomes: outcomesByPlace(places)`, `places` by points then Tokens (RULING-25), and `score` "Points". `tieBreakers` gives "Tokens" **only when two Seats have equal points**, since the site shows a tie-breaker whenever there is one.
- **`summary.how`**, the same words as the last line of the history:
  - "Sam wins with 57 points, after 5 rounds"
  - "Sam wins with 57 points, ahead of Ana on Tokens, after 5 rounds"
  - "Sam and Ana share the win with 57 points and 3 Tokens each, after 5 rounds"
- **`summary.facts`**, one a Seat: "Whale Watcher · 57 points: 24 from the Orca, 29 from Passengers, 4 from upgrades · 11 Passengers unloaded". "Lost to discharges" is added only when there are any.

  | Part | Counts |
  |---|---|
  | From the Orca | the whole Orca bonus: the ferry's, Passengers' and Pod Sighting's |
  | From Passengers | loading and unloading, with the islands' and Events' bonuses |
  | From upgrades | the Salvaged Schooner's ability, Repairs included |

- **`summary.rounds`**: "Round 3: Heading Home · Sam 31 (+9), Ana 28 (+6), Bo 22 (+11)".
- **`progress`**: the best score at the end of any round so far, out of 50, at most 0.99 until the Match is over, then 1. It never goes down.
- **`standing`, `seatStatus`, `team`**: not given. No Seat is out before the end.

### 5.7 Checkpoints and undo

- **`checkpoint`**: "Placing ferries"; then "Round 3" while the Event is carried out and cards are chosen; then "Round 3 · Whale Watcher" for each turn.
- **Undo** is the platform's: a Seat's own Moves, one at a time, back to the last card drawn or the last step by another Seat. So `refresh`, `call` and `end-turn` can't be taken back when they draw.
- **`undoBarrier`** is true only for an `end-turn` that turns face-down discards up.

## 6. Seat Views

**Everyone sees:** the round, phase, Event, the Orca, every ferry's space, points, Tokens, tracks and points by part; the Mainland Terminal; how many Passengers of each flag wait at each island; the Passengers aboard each ferry, face-down ones as a flag; how many Manifest cards each Seat holds; cards played this round; cards taken out for the Seat count; turn order; the whole of the current turn; both discard piles; the number of face-down discards this turn and their flags; how many cards are in each deck, and the flag of the top Passenger; the finished rounds. While ferries are placed, also the highest card each Seat showed.

**A Seat sees besides:** its own hand and its own `seen` list. `seen` is for the Computer Opponents; **the table never shows it** (RULING-21).

**"Reveal all" sees:** every hand, both decks, and the fronts of face-down Passengers.

## 7. Match Events and Game messages

### 7.1 Match Events

| Event | Says | Secret |
|---|---|---|
| `setup` | ferries, cards taken out, the starting Passengers, the highest cards | each hand, to its Seat |
| `place` | Seat, space | |
| `event` | the Event, the Tokens gained, the Passengers added | |
| `passed` | every Seat passed a card | |
| `pass` | giver, receiver, card | the whole event is `privateTo` those two |
| `repair` | Seat, track, new value, points | |
| `reveal` | every card turned up, the turn order | |
| `turn` | Seat, card, Orders, Tokens gained and paid | |
| `sail` | Seat, from, by way of (for a sail out and back, the first neighbour in the map's list), to, cost, the Orca bonus and its parts | |
| `load`, `unload` | Seat, space, Passenger or its flag, cost, gains, Upgrade | |
| `upgrade` | Seat, track, new value, cost, points | |
| `orca` | Seat, from, to | |
| `refresh` | Seat, Passengers discarded, Passengers added | |
| `call` | Seat, Passengers added | |
| `discharge` | Seat, Passenger or its flag | |
| `reshuffle` | which deck, how many cards | |
| `refill` | Passengers added at the end of a turn | |
| `turned-up` | the face-down discards of the turn | |
| `end-turn` | Seat, points and Tokens over the turn | |
| `last-round` | the Seats on 50 or more | |
| `cards-pass` | each played card and the Seat it goes to | |
| `end` | the result's words | |

- **A face-down Passenger is reported by its flag alone.** Its front is not in the event even for "reveal all".
- **Nothing is reported while Seats are still choosing.**
- What ends a turn is reported before the State moves to the next Checkpoint, and what starts the next one after it, so the history files each under the right heading.

### 7.2 Game messages

**A line for each step that matters and a closing total**, about 6 to 8 lines a turn, the same in the history and the Table chat. One example of each line; together they are not one turn:

> Highest cards: Ana 12, Sam 9, Bo 5
> Sam places the Whale Watcher at Lopez
> Event: Ahead of Schedule. Everyone gains 2 Tokens, and 2 extra Orders this round
> Everyone passes a Manifest card to the right
> Sam passes card 11 to Ana *(only Sam and Ana see this)*
> Sam repairs: Capacity to 4
> Manifest cards: Ana 11, Sam 8, Bo 3
> Sam plays card 8: 6 Orders, 2 Tokens
> Sam sails into the Orca space: +3 points, +1 Token
> Sam unloads Kayak Gang at Orcas: +2 points, +1 Order
> Sam unloads a USA Passenger at Anacortes: +2 Tokens
> Sam loads a USA Passenger at Orcas: +1 point
> Sam upgrades Capacity to 5 for 2 Tokens
> Sam moves the Orca to Shaw
> Sam refreshes: 3 Passengers leave, 4 arrive
> Sam calls 4 Passengers for 1 Token
> Sam discharges Totem Carver: −1 point
> Sam ends the turn: +6 points, +3 Tokens
> Sam has 52 points: this is the last round
> Played cards pass left: 11 to Sam, 8 to Bo, 3 to Ana

- **"Sam plays card 8: 6 Orders"** says all the Orders of the turn, Extra Orders and the Event's included.
- **An Upgrade by the Salvaged Schooner** adds "+2 points" to its line.
- **No line for:** the ferries dealt, a sail without the Orca bonus, `refill`, `turned-up`, `reshuffle`.
- **A Token spent as an Order** is added to that step's line: "for 1 Token".
- **`last-round`** has no line when the turn that decides it is the round's last.
- **Points, Tokens and Orders are terms**, drawn as icons with their words for screen readers. So are ferries and Passengers' flags.

## 8. The conformance suite

`test/conformance.ts`:

- **`exercises`**: `matchEvents`, `simultaneousDecisions`, `seatOptions`.
- **`hiddenVariant(state, seat, rng)`** deals again what the Seat can't see:
  - other Seats' Manifest cards, except those `seen` places with one Seat, keeping each hand's size and what `seen` and `under` allow;
  - both decks' order, and which Passengers are in the deck and which are face-down (at islands, aboard, or discarded this turn), keeping every flag, the top card's included.
- **Random Matches are long but do end.** In 400 with the prototype's rules, the median was about 1,050 Moves and the longest 2,525. `maxSteps` is 20,000.

## 9. Computer Opponents

### 9.1 The engine

One engine, `ferry-frenzy`, in `src/opponents/`, first tried in [Prototype a Computer Opponent to test strength and speed](https://github.com/LordOfTheMeeples/FerryFrenzy/issues/10).

1. **It plays from the Seat View alone.** It builds a State from the view, filling what it can't know at random: hands from the cards not seen, within `seen` and `under`; the deck and face-down fronts from the Passengers not in view. *The prototype read the true deck; the build must not.*
2. **A whole-turn planner.** A beam search through `game.apply` on copies of that State, keeping the best part-finished turns at each step. How many it keeps is its **width**. A hand-written evaluator scores where each turn ends. It plans again at every Move, and `decide` returns the first.
3. **Steps that draw** (`refresh`, `call`) are tried apart: each is sampled a few times and taken only if it beats the plan without it.
4. **A Manifest card search** on top: play the round out against cards the other Seats probably hold, 8 times for each card, and take the best on average.
5. **No value for the card passed on**, and **no separate turn model**: neither helped.
6. **Placing, Nautical Protocol and Repairs** are decided the same way at every Difficulty: the space its best card plans best from, at its own width up to 5; the card that is weaker in general; the track worth most.

The prototype's evaluator weights (`W0` in its `engine.ts`) are the starting values.

### 9.2 The five Difficulties

One Style, Balanced. `budget(difficulty)` gives the width. Every number is a starting point.

| Difficulty | Width | Manifest card | Refreshes and calls Passengers | Leaks |
|---|---|---|---|---|
| Beginner | 5 | random | never | all five |
| Novice | 15 | the most Orders | never | chases the Orca, ignores the clock, careless card choice |
| Intermediate | 30 | the one its own turn plans best with | yes | none |
| Advanced | 150 | card search, 8 samples | yes | none |
| Expert | 1,000 | card search, 8 samples | yes | none |

**Beginner is set by people:** someone in their first or second Match should win a fair share. The other Difficulties are spaced from there, and the steps need not be equal.

**The Leaks**, each one switch, with its starting settings over `W0`:

1. **Ignores distance:** picks Passengers by what they pay, however far they go. `upDist 0, upBase 0, downDist 0, down 2.5`.
2. **Chases the Orca** even when something else pays more. `orcaNear 0.4`, and 2 points added to a turn's score once the bonus is taken.
3. **Ignores the clock:** plays the last round as if more were coming. Rounds left never count as fewer than 2.5, and 50 points is not treated as the end.
4. **Over-upgrades:** buys Upgrades that won't pay back. `trackOrders 2, trackCap 1.2, trackOrca 1.2, trackOrcaTok 1.2`.
5. **Careless card choice:** a random card it can pay for (Beginner), or always the most Orders (Novice).

"Never refreshes" includes the last step of a turn, where the prototype still did.

**No Difficulty forgets a card it has seen.** Only the card search looks at other Seats' hands, so the lower three never use that memory.

**Time:** Expert takes about 1 second a Move and 10 seconds a whole turn at most, on the owner's desktop, and is measured on the server too. The prototype's slowest Move took under half a second.

### 9.3 Strength

`npm run strength` plays every comparison on half the computer's cores and writes `strength/report.json`, which is committed. 400 Matches for each, at 2 and at 4 Seats: one Seat at a Difficulty against the one below in every other Seat, the same seeds replayed from every Seat. Split into independent parts run at the same time. By estimate 10 to 15 minutes in all.

| | Blocks a release | Target |
|---|---|---|
| Each Difficulty against the one below, 4 Seats | the whole margin of error is above 25 % | 35 % |
| The same, 2 Seats | the whole margin of error is above 50 % | 60 % |
| Intermediate against the simple greedy player | under 95 % | |

- **When:** before the first production release, and after any change to the engine, rules or card values that could reorder the Difficulties.
- **What checks it:** a deploy to `prd` stops without a committed report that passes. It doesn't check that the report is for the latest engine. Pull requests and `dev` don't need one.
- **Expert is at risk.** The prototype's Expert won 30 ± 8 % against Advanced at 4 Seats, not clear of even, and 61 ± 9 % at 2. The remedy: narrow Advanced, or widen Expert within its time.
- **For tuning:** the Whale Watcher won about half of 4-Seat Matches, and the Salvaged Schooner and Salish Sprinter about 13 % each. All ferries share one set of weights, so some of that may be the engine playing those two badly.
- If Beginner to Novice feels too steep to people, soften Novice.

## 10. The Game client

`fullWidth: true`, `takesInput: true`: the table takes every Move itself, so the site shows no Move bar.

### 10.1 The table

**Map and docks**, from [Prototype the table on desktop and phone](https://github.com/LordOfTheMeeples/FerryFrenzy/issues/7).

- **The map** is in the centre, with ferries and the Orca on it.
- **Two docks** are the Mainland Terminal: Victoria's (Canada) and Anacortes's (USA).
- **Islands show a count for each flag**, not cards.
- **The Seats** run along the top in turn order, each with its played card and points, the acting Seat ringed. While cards are chosen they stand in Seat order.
- **Who gets your card is said by your hand** while you choose: "Goes to Ana next". Nautical Protocol's button says it too: "Pass card 11 to Bo". The Event is beside or under them.
- **Your ferry** is at the bottom, drawn as a hull with its seats. A two-slot Passenger takes two; one that takes no slot adds a place of its own. The Orders left, Tokens and the turn's buttons are next to it.
- **Tapping opens the detail** of a Passenger, a Seat's ferry, a place, the Event, the decks and discard piles, and the list of all Manifest cards, which marks those taken out for the Seat count and never says who holds or has played one.

| | Desktop | Tablet, upright | Phone |
|---|---|---|---|
| Docks | either side of the map | side by side under the map | side by side under the map, each scrolling |
| Island counts and loading bonus | on the map, by each island | on the map, by each island | counts in a strip under the map; bonus when tapped |
| Other Seats | Tokens, upgrades and Passengers shown | the same | card, points and name; the rest when tapped |
| Your upgrade tracks | shown | when tapped | when tapped |
| Your hand | shown | shown | shown while choosing a card, otherwise a button |

- **A phone fits it without scrolling the page.** "More" on a dock swaps the map for the full lists of waiting Passengers, and "Map" swaps back. It opens by itself while choosing Passengers to Refresh.
- **A tablet held sideways** gets the desktop's layout. A phone held sideways may scroll down, but nothing is cut off at the sides.
- **Watching, or a Replay that reveals all:** the bottom shows the acting Seat's ferry, or when no Seat is acting the last that did, and its hand only in "reveal all". Fronts of face-down Passengers show only there, in the detail.
- **No preferences.**

### 10.2 Taking a turn

**Tap does it**, from [Prototype taking a turn on screen](https://github.com/LordOfTheMeeples/FerryFrenzy/issues/9).

1. **What can be done now glows**: spaces, Passengers, the next step of an upgrade track. One tap does it. Tapping anything else opens its detail, with why it can't be used now.
2. **What a step earns is written on the thing itself**, as icons: "+2 points +1 Token" on the Orca space. A plain step that costs an Order and earns nothing extra has no label.
3. **Costs:** Orders left and Tokens are always shown above the turn's buttons. A label shows a cost only when Tokens pay it. While a Mainland batch runs, the strip says more of the same is free.
4. **A step with a choice opens a small choice**: 2 points or 2 Tokens; which track to Upgrade, or none.
5. **Buttons for what isn't on the table**: Upgrade; move the Orca (then tap a ringed space); Refresh (then tap Passengers); call Passengers; End turn. Only those the Seat can use are there.
6. **To read something that glows**, press and hold it, or point at it with a mouse, and its detail opens without doing the step. From the keyboard, a "Details" key (`i`) does the same for what has the focus.
7. **Discharge** is a button in the detail of a Passenger aboard, whether or not it could be unloaded here.
8. **Undo** is the site's own, in the header and on Ctrl+Z. The table has no second one.
9. **Steps that draw ask first**, since Undo can't reach them: Refresh and call Passengers.
10. **End turn asks first only when something would be lost**, and names it: "You lose 2 Orders and the Orca move." Those are Orders, an Upgrade it could still pay for, an Orca move and a Refresh.

**Outside a turn, a tap picks and a button confirms**: "Place here", "Play card 8", "Pass card 11 to Bo", "Upgrade Capacity". Undo can't take these back once the other Seats have answered, which Computer Opponents do at once. While others still choose, the table shows the choice and lets the Seat change it.

### 10.3 What the site shows around it

| Where | Shows |
|---|---|
| Header (`headline`) | "Placing ferries"; "Round 1"; "Round 3 · Heading Home"; "Round 5 · last round · Repairs"; "Over after 5 rounds" |
| Beside a Seat's name (`seatTitle`, `score`) | "Whale Watcher" and "31 points" |
| Seat details (`seatFacts`) | ferry, Tokens, its three upgrade tracks, Passengers aboard out of capacity, how many Manifest cards in hand, card played this round |
| The Lobby (`seatLook`) | each ferry's piece, with its symbol |
| Terms (`term`) | the icons |

### 10.4 Playback

The client gives its own script, `playback(view, events)`: a passage for each turn, sections by round, and `jumpGroup` puts turns under their round.

- **Your own steps never hold up your next tap.** The ferry glides and what was earned floats up, but your own steps have no beats. Only other Seats' steps hold the table.
- **Holds**, live. A beat's `ms` is half of these, since live Playback runs at half speed. All are to be tuned by eye.

| Step | Holds |
|---|---|
| Event; Manifest cards turned up | 1.8 s; 1.6 s |
| A turn starts; ends | 0.8 s; 0.4 s |
| Sail | 0.6 s a space, plus 0.6 s for an Orca bonus |
| Load, discharge, place a ferry | 0.6 s |
| Unload, upgrade, move the Orca, call Passengers, Repairs | 0.8 s |
| Refresh; cards pass, left or right | 1 s; 1 s |
| Later Passengers in a Mainland batch | 0.4 s |

By estimate a 12-step turn takes about 9 seconds. With reduced motion asked for, the holds are the same without the gliding.

- **The Recap** lists everything missed this round, a row a turn: "Sam's turn, card 8: +6 points, +3 Tokens". Tapping a row plays the whole turn.
- **A Replay steps one Move at a time**: no `frameEnds`.
- **The history drawer is the site's.**
- **Known limits:** playing one line back from the history plays its whole turn. A viewer's own turns don't play step by step in a Recap.

## 11. Art

**All of it is redrawn by us as vectors, close to the designer's**, from [Decide where each piece of art comes from](https://github.com/LordOfTheMeeples/FerryFrenzy/issues/13). Nothing from the PDFs ships. The table's art is in its code, since a table must work without image files.

| Piece | What it is | Ships as |
|---|---|---|
| Map | Traced from his: same coastlines, island colours, thick black outlines, white circles, green routes. Plain or lightly textured sea. No names in it: the table writes them, so a ferry never covers one | code |
| Icons | points, Token, Order, Upgrade, destination, Refresh, capacity; in the colour of the text around them | code |
| Orca | traced from his, black and white; its piece is the Orca on a white badge | code |
| Maple leaf, US flag | drawn fresh, readable at about 20 pixels | code |
| Ferry pieces | one side-on boat in the ferry's colour, its symbol large on the hull | code; and an SVG each in `art/` for the Lobby |
| Shelf's box | the title over a piece of the map, with a ferry and the Orca | `art/`, SVG, 600×600 |
| Shelf's contents | the map, a fan of Passenger and Manifest cards, the four ferries | `art/`, SVG, 1200×800 |

Passenger, Manifest and Event cards and the ferry boards are drawn in code from the data, in his colours, with no pictures.

- **The dark theme** changes only the sea (deep blue), the routes (a lighter green) and the shading. Islands, spaces and ferries keep their colours.
- **Ferries are solid; islands' spaces and Passenger cards are pastel.**
- **Colour never stands alone.** Each ferry has a symbol, on its piece, its Seat's panel, its hull and in the Lobby: Salvaged Schooner a wrench, Whale Watcher a whale's tail, Harbor Hauler a crate, Salish Sprinter a lightning bolt. An island's colour never stands without its name.
- **Not proven yet:** the symbols at 25 pixels, a ferry's width on a phone's map. One that can't be read is changed when the owner checks the art.

## 12. Build order

Each step is a ticket. It is done when its tests pass, the typecheck is clean, and this spec says what the build decided ("As built").

1. **Scaffold.** `meeples new` in an empty folder, copied in and renamed; SDK `^0.7.0`; `src/rules/data.ts` and its test; `ci.yml` with its first job. AT-37.
2. **The rules.** Setup, rounds, every Move, every Event, the end. AT-1 to AT-9, AT-11 to AT-27, AT-29, AT-30 and AT-35.
3. **Views, events and guards.** Seat Views, Match Events, Game messages, Checkpoints, results, undo; conformance; the fuzz; the first golden Records. AT-10, AT-28, AT-31 to AT-34, AT-36, AT-38 and AT-39. Until step 7 the fuzz and AT-39 use the SDK's random player. *The Game is now playable on the site's default client.*

Then two lines that touch different files and can run at the same time:

- **The table**
  - 4\. **Art**: the map in both themes, icons, ferries, symbols, the shelf. **The owner checks it** before the table is built around it.
  - 5\. **The table and taking a turn**, on all screens, with its smoke tests.
  - 6\. **Playback**, the Recap, and what the site shows around the table.
- **The Computer Opponents**
  - 7\. **The planner**: Beginner, Novice and Intermediate, from the Seat View; the engine fingerprints; Beginner and Intermediate join the fuzz.
  - 8\. **The card search**: Advanced and Expert; `npm run strength`; tuning until the report passes.

Then together:

9. **First deploy to `dev`**, as soon as steps 5 and 7 are done: `deploy.yml`, and the whole Match on a real phone. *No prototype has been tried on a real phone, so this comes before the rest is polished.*
10. **Ready to release**: all golden Records and smoke tests, the local-site test, the strength report, the checks on `dev` (§14.3).
11. **Production**, on the owner's word.

## 13. Acceptance tests

Each is a test in `test/`, with scripted draws (`scriptedRandom`), unless it says otherwise.

**Setup**

- **AT-1** For 2, 3 and 4 Seats: the cards taken out are R-SETUP-2's, every other card is dealt once, hands are 4, 3 and 3 cards, and each ferry has its starting card and Tokens. The starting cards of ferries not in the Match are dealt like any other.
- **AT-2** Ferries are placed from the highest card shown down, on any of the 10 spaces, and the hands are whole again afterwards.

**The Orca**

- **AT-3** (RULING-1) The Orca may be moved onto a space with ferries, never to Victoria or Anacortes, and the move may go unused.
- **AT-4** (RULING-2, R-ORCA-3) Leaving costs a Token after sailing in, and after the Seat's own Orca move onto its ferry. It is free after starting there, and once the Orca has been moved away. With no Token, a ferry that owes one is offered no sail.
- **AT-5** (RULING-3) A ferry that starts on the Orca leaves free, comes back for the bonus, and pays to leave again. The Salish Sprinter leaves and comes back in one `sail`.
- **AT-6** (RULING-4) A ferry placed on the Orca gains nothing and leaves free in its first turn.
- **AT-7** (RULING-5, R-ORCA-1) The first entry pays the ferry's, every Passenger's and Pod Sighting's bonus together. A second pays nothing, even with a new Orca Passenger aboard. The Orca coming to a ferry pays nothing.

**Passengers**

- **AT-8** (RULING-6) Face-down, a no-slot and a two-slot Passenger each take 1 slot, and an Orca Passenger pays nothing. On a full ferry a face-up no-slot Passenger can still be loaded.
- **AT-9** (RULING-7) A terminal of 10 is not cut to 7. `call` adds 4 on top. With 2 cards in the deck and discards, the discards are shuffled in, and when there are still too few, what there is comes. With none, `call` is not offered.
- **AT-10** (RULING-23) With two face-down Passengers of one flag, `load` takes the one waiting longest and `unload` the one aboard longest, and no view, template or event tells them apart.

**Ferries**

- **AT-11** (RULING-8) The Salish Sprinter ends one or two spaces away for one Order, never beyond the Orca space, and a one-space sail leaves nothing over.
- **AT-12** (RULING-9) With no Orders, one Token takes the Salish Sprinter two spaces and pays for a whole Mainland batch.
- **AT-13** (RULING-10) The Harbor Hauler loads three for one Order. An Upgrade, a discharge, or turning to unloading ends the batch, and the next costs an Order. Points or Tokens is chosen for each. At an island each costs an Order.
- **AT-14** The Whale Watcher never pays to leave the Orca space, keeps a capacity of 3, and gains its Orca Tokens with its points.
- **AT-15** The Salvaged Schooner gains 2 points for each step, twice for two steps on one track, and nothing when no track can go up.

**Upgrades and Manifest cards**

- **AT-16** (RULING-11) Card 1's three Upgrades are used between other steps, with Tokens earned in between. A Passenger's Upgrade is part of its `unload`, and can't be kept.
- **AT-17** (RULING-12) Upgrading Extra Orders gives an Order at once, from the card, from a Passenger, and in the turn after Repairs.
- **AT-18** (RULING-13) Repairs is asked of all Seats at once and shows no answer before all are in. It is free and pays the Salvaged Schooner 2 points. A Seat with every track full is not asked; with all Seats so, nobody is.
- **AT-19** (RULING-14) Cards 11 and 12 are not offered without a Token, and the Token is paid as the turn starts. In every hand of 200 random Matches, some card can be paid for.
- **AT-20** (RULING-17) Every track starts on its first step, goes up one step at a time, and stops at its top.
- **AT-21** Orders are used before Tokens. A Token that pays for an `unload` is not there for its Upgrade.
- **AT-22** `refresh` takes up to the card's number, may take none only when there is room to fill, is offered once, and draws nothing when 7 or more are left.
- **AT-23** `discharge` costs 1 point, once a turn, and is not offered at 0 points.

**Events**, one each

- **AT-24** (RULING-15) Each island Event pays 1 point for a load and for an unload there, on top of the printed bonus. Unloading a Passenger and loading it again pays twice.
- **AT-25** Pod Sighting adds 3 Passengers at once, and 2 points to the Orca bonus once a turn.
- **AT-26** Ahead of Schedule and State Funding give their Tokens at once, in time to choose card 11 or 12, and their Orders in each turn.
- **AT-27** Heading Home pays 2 points for each face-down load, on top of the island's bonus.
- **AT-28** Nautical Protocol passes the highest or the lowest card to the right, all together. Only giver and receiver can tell which.
- **AT-29** There is no Event in the first round. An empty Event deck is made again from the used Events.

**The end**

- **AT-30** (RULING-16) A Seat that reaches 50 and discharges to 49 doesn't end the Match.
- **AT-31** (RULING-24, RULING-26) The last round is announced after the first finished turn on 50 or more, but not for a Seat put on 50 by Repairs before its turn, nor when that turn is the round's last. Played cards don't pass.
- **AT-32** (R-END-1, RULING-25) Equal points go to the most Tokens, for every place. Level on both, Seats share the place, and a shared first is a draw. Tokens are given as a tie-breaker only when points are equal.
- **AT-33** Each Seat's points by part add up to its score, the round lines are right, and `progress` never goes down.

**Turns, undo and views**

- **AT-34** Each line of §7.2 is said word for word, each from a scripted step that causes it, and the closing total of one whole scripted turn adds up.
- **AT-35** (R-ROUND-3 to 5) Turns go from the highest card down, the terminal is filled after each, and played cards go to the Seat on the left.
- **AT-36** Undo goes back through sails, loads and unloads to the last card drawn and no further. A `refresh` that draws nothing can be taken back. An `end-turn` that turns up face-down discards can't.
- **AT-37** The Game's cards, ferries and map equal `docs/*.json`, but for the listed corrections. Every two-space sail has one route.
- **AT-38** (RULING-20, 21, 22) A Seat View holds no other Seat's cards, no front of a face-down Passenger, and only the flag of the deck's top card. Discards of the turn show their fronts once it ends.
- **AT-39** (RULING-18) A Player drops out in the middle of a turn, and a Computer Opponent finishes the Match.

## 14. CI, release and what people check

### 14.1 CI

This repo's own `ci.yml` and `deploy.yml`, starting from [Liar's Dice's](https://github.com/LordOfTheMeeples/LiarsDice/tree/main/.github/workflows), not the platform's shared ones. Three jobs at the same time, on every pull request and push to `main`, and again before a deploy. All must pass.

1. **Typecheck, tests and the release build.**
   - `meeples test --runs 50`, and the suite again at each of 2, 3 and 4 Seats.
   - **Six golden Records**, two at each Seat count, together covering all four ferries and every Event, replayed, and their Computer Opponent Moves decided again.
   - **Engine fingerprints**: each Difficulty's answers to a fixed set of situations.
   - The acceptance tests, and every saved fuzz failure replayed.
2. **Smoke tests in a browser**, with Playwright.
   - On a phone and a desktop: place a ferry, choose a card, play a whole turn with an Undo, end it.
   - From scenarios (`test/scenarios.ts`): a Refresh, Nautical Protocol, Repairs, the last round, a tied result.
   - On a phone, a tablet and a desktop, light and dark: nothing overflows the page.
   - Once on a local site (`startLocalSite`): pick ferries in the Lobby, reload for the Recap, step through a Replay.
3. **A 60-second fuzz**, with random players, Beginner and Intermediate mixed. After every step: all 48 Passengers and all the Match's Manifest cards are each in exactly one place; no score, Tokens or Orders are below 0; no ferry is over capacity; each Seat's points by part add up to its score.

A change to the rules, card values or the engine rewrites the golden Records and fingerprints on purpose, by their update scripts, and the changes are reviewed with it.

### 14.2 Release

- **Deploys are started by hand**, from `main` only, to `dev` or `prd`. No preview: every deploy offers the Game to everyone.
- **Production gets only a commit already tried on `dev`**, and only on the owner's word. The workflow doesn't enforce this. It does stop a `prd` deploy without a passing strength report (§9.3).
- **The first deploy adds the Game to the registry.** The platform isn't deployed for it.
- **Rolling back** is running Deploy with an earlier commit's SHA. It skips CI and the build. It doesn't undo data: open Matches are rebuilt on that version, and one that no longer fits can't be opened.

**What only the owner can do first:**

| Step | Blocks |
|---|---|
| Let this repo's CI read the `sdk` package (organization → Packages → `sdk` → Manage Actions access → add `FerryFrenzy`, Read) | the first CI run |
| Add this repo to the Infrastructure repo's Terraform, which makes its `dev` and `prd` environments | the first `dev` deploy |
| Ask the designer whether he may be named on the shelf (§5.1) | nothing: without a yes, the credit is left out |
| **Put the site on SDK 0.7.** On 2026-12-30 it still ran 0.6 (last deployed 2026-11-17), and it refuses a Game built for another minor version. Guards of Atlantis II and Liar's Dice are on 0.7 on their `main`, not deployed: they are deployed again with the site. The same platform deploy brings the shorter wait between Computer Opponents' Moves | the first `dev` deploy |

### 14.3 What people check

1. **Early in the build**, the owner checks the art: the map beside the designer's, the icons and ferry symbols at phone size, in both themes, and under simulated colour blindness.
2. **On `dev`:** the owner plays a whole Match on a real phone; two people play one together; Expert's thinking time is measured on the server.
3. **Before production:** the owner plays a few Matches at each Difficulty and signs off, and a newcomer tries Beginner.

The designer is invited to play on `dev`. Nothing waits for him.
