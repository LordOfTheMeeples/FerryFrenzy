# PROTOTYPE, never main: taking a turn

For [Prototype taking a turn on screen](https://github.com/LordOfTheMeeples/FerryFrenzy/issues/9). One full turn with the real rules, on the chosen table (layout B of `../table`), taken three ways. Four situations, three screen sizes.

Open `turn.html` in a browser. To rebuild it after changing `turn.js` or `turn.css`: `python docs/prototypes/turn/build.py`. `check.cjs` takes pictures and plays random turns.

- **A, Tap, then confirm**: a tap picks a step; the strip at the bottom says its cost and what it earns, with a button to do it. A second tap on the same thing does it too.
- **B, Tap does it**: what a step earns is written on the thing itself; one tap does it, and Undo takes it back.
- **C, Move bar**: the site's own Move bar, a button for each kind of Move and a list to choose from.

`#a-full-phone` in the address opens way a, situation full (all, up, two, full), phone size.

**Chosen by the owner: B, Tap does it.** The reasons and known limits are on the ticket.
