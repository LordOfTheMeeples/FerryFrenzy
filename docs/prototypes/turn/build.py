"""PROTOTYPE, never main. python docs/prototypes/turn/build.py, then open turn.html. Takes the table's look from ../table/template.html."""
import base64, json, pathlib
here = pathlib.Path(__file__).parent; docs = here.parent.parent; table = here.parent / 'table'
uri = lambda n, t: f"data:image/{t};base64," + base64.b64encode((table / 'art' / n).read_bytes()).decode()
load = lambda n: json.loads((docs / n).read_text(encoding='utf-8'))
read = lambda p: p.read_text(encoding='utf-8')
c, f, m = load('cards.json'), load('ferries.json'), load('map.json')
data = dict(manifest=c['manifest'], events=c['events'], passengers=c['passengers'], ferries=f['ferries'], map=m)
art = dict(clean=uri('map-no-names.jpg', 'jpeg'), map=uri('map.jpg', 'jpeg'), canada=uri('canada.png', 'png'), usa=uri('usa.png', 'png'), orca=uri('orca.png', 'png'))
old = read(table / 'template.html')
head = old[:old.index('<script>{')]
head = head.replace('Ferry Frenzy table layouts', 'Ferry Frenzy: taking a turn').replace('Three layouts of the table (A, B, C) x four mid-game states x four screen sizes, for ticket 7. Looks only: no rules run.', 'Three ways to take a turn on the chosen table, with real rules, for ticket 9.')
head = '\n'.join(l for l in head.split('\n') if 'claude:search' not in l).replace('</style>', read(here / 'turn.css') + '</style>')
head = head.replace('Previous layout', 'Previous way').replace('Next layout', 'Next way')
js = read(here / 'turn.js').replace('/*DATA*/null', json.dumps(data, ensure_ascii=False)).replace('/*ART*/null', json.dumps(art))
page = head + '<script>{\n' + js + '\n}</script></body></html>'
(here / 'turn.html').write_text(page, encoding='utf-8'); print(len(page))
