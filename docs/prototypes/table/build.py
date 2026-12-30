"""PROTOTYPE, never main. Inlines the data and art into one page: python docs/prototypes/table/build.py, then open table.html."""
import base64, json, pathlib
here = pathlib.Path(__file__).parent; docs = here.parent.parent
uri = lambda n, t: f"data:image/{t};base64," + base64.b64encode((here / 'art' / n).read_bytes()).decode()
load = lambda n: json.loads((docs / n).read_text(encoding='utf-8'))
c, f, m = load('cards.json'), load('ferries.json'), load('map.json')
data = dict(manifest=c['manifest'], events=c['events'], passengers=c['passengers'], ferries=f['ferries'], map=m)
art = dict(clean=uri('map-no-names.jpg', 'jpeg'), map=uri('map.jpg', 'jpeg'), canada=uri('canada.png', 'png'), usa=uri('usa.png', 'png'), orca=uri('orca.png', 'png'))
page = (here / 'template.html').read_text(encoding='utf-8')
page = page.replace('/*DATA*/null', json.dumps(data, ensure_ascii=False)).replace('/*ART*/null', json.dumps(art))
(here / 'table.html').write_text(page, encoding='utf-8'); print(len(page))
