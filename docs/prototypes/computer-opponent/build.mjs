// PROTOTYPE. node build.mjs, then open play.html.
import { rolldown } from 'rolldown'; import { readFileSync, writeFileSync } from 'node:fs';
const uri = (n, t) => `data:image/${t};base64,` + readFileSync(`../table/art/${n}`).toString('base64');
const b = await rolldown({ input: 'play.ts', platform: 'browser' }), { output } = await b.generate({ format: 'iife', minify: true });
const js = `const ART=${JSON.stringify({ map: uri('map.jpg', 'jpeg'), orca: uri('orca.png', 'png') })};` + output[0].code;
writeFileSync('play.html', readFileSync('page.html', 'utf8').replace('/*JS*/', () => js.replaceAll('</script', '<\\/script'))); console.log(js.length);
