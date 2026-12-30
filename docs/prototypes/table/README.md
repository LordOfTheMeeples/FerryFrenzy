# PROTOTYPE, never main: the table's layout

For [Prototype the table on desktop and phone](https://github.com/LordOfTheMeeples/FerryFrenzy/issues/7). Three layouts, four mid-game states and three screen sizes on one page. It draws the real cards, ferries and map from `docs/`, but runs no rules.

Open `table.html` in a browser. To rebuild it after changing `template.html`: `python docs/prototypes/table/build.py`.

- **A, Printed board**: the board as printed, terminals above and below the map; a phone scrolls.
- **B, Map and docks**: the Mainland Terminal split into Victoria's and Anacortes' docks beside the map; a phone fits one screen.
- **C, Board of stops**: a column per stop, with who waits there and who wants to go there; a phone has tabs.

`#b-full-phone` in the address opens layout b, state full, phone size. `art/map-no-names.jpg` is the designer's map with the island names painted out by script.
