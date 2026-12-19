import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { buildCovenantHtmlV011, COVENANT_SOURCE_V011 } from './build-covenant-v011.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = await readFile(new URL('../'+COVENANT_SOURCE_V011+'/index.html', import.meta.url), 'utf8');
const bundle = await buildCovenantHtmlV011(root);
const buttons = html => [...html.matchAll(/<button ([^>]+)>(.*?)<\/button>/g)];
const target = a => a.match(/(?:id|data-command|data-hold)="[^"]+"/)?.[0];

test('Les commandes conservent leurs cibles et la page de jeu correspond à la compilation', async () => {
  assert.deepEqual(buttons(bundle.split('<script>')[0]).map(m=>target(m[1])),buttons(source).map(m=>target(m[1])));
  assert.ok(bundle === await readFile(new URL('../dlc/covenant/index.html', import.meta.url),'utf8'));
});

test('Chaque pictogramme dispose d’un tracé local, d’un nom accessible et d’une cible unique',()=>{
  const items=buttons(bundle).filter(([, ,body])=>body.startsWith('<svg class="helm-icon"'));
  assert.equal(items.length,12);
  assert.equal(new Set(items.map(([,attr])=>target(attr))).size,12);
  for(const [,attr,body] of items) {
    assert.match(attr,/aria-label="[^"]+"/);
    assert.match(body,/aria-hidden="true" focusable="false"/);
    assert.match(body,/<path d="[Mm][^"]+"\/>/);
    assert.doesNotMatch(body,/href|Ⅱ|↥|✕/);
  }
});

test('Le retour de souvenir reste conditionnel et le bouton de carte garde son raccourci',()=>{
  const header=bundle.match(/<header class="top".*?<\/header>/)[0];
  assert.match(header,/<button id="leaveScene" hidden /);
  for (const [id,label,key] of [['mapBtn','Carte','M'],['codexBtn','Dossiers','C']]) {
    const [,attrs,body]=buttons(header).find(m=>target(m[1])==='id="'+id+'"');
    assert.ok(attrs.includes('aria-label="'+label+'"'));
    assert.ok(body.includes(label+' <kbd>'+key+'</kbd>'));
  }
});
