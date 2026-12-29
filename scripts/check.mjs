import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { catalogue, familyPath, eraNames, hashes, topicsText, picks } from '../assets/model.js';
import { canopy } from '../assets/canopy.js';

const file = path => readFileSync(new URL('../' + path, import.meta.url));
const db = JSON.parse(file('data/atlas.json'));
const lib = catalogue(db);
const nodes = Object.keys(lib.N);
const keys = groups => groups.flatMap(g => g.nodes);
const equalIDs = (a, b, label) => assert.deepEqual([...a].sort(), [...b].sort(), label);
const present = (x, label) => assert.ok(typeof x === 'string' && x.trim(), label);
function checkRoute(path) {
  const view = lib.parse(path);
  assert.equal(view.path, path, 'Route: ' + path);
  if (view.tab !== 'node') present(lib.chapter(view).title, path);
  return view;
}
assert.equal(nodes.length, 426);
assert.equal(db.eras.length, 14);
assert.equal(db.eras.find(e => e.id === 'shared').nodes.length, 61);
assert.equal(db.domains.length, 5);
assert.equal(lib.families.length, 25);
assert.equal(lib.families.flatMap(f => f.groups).length, 93);
assert.equal(Object.values(lib.P).flatMap(e => e.groups).length, 72);
equalIDs(db.eras.flatMap(e => e.nodes), nodes, 'All nodes, once per timeline');
equalIDs(lib.families.flatMap(f => f.nodes), nodes, 'All nodes, once per tree');
equalIDs(keys(lib.chapter(checkRoute('#topics/nodes')).groups), nodes, 'Full view');
equalIDs(keys(lib.chapter(checkRoute('#topics/all')).groups), Object.keys(lib.F), 'All topics');
equalIDs(Object.keys(eraNames), Object.keys(lib.eras), 'Era labels');
equalIDs(Object.keys(topicsText), Object.keys(lib.routes), 'Comparison labels');

for (const path of Object.values(hashes)) checkRoute(path);
for (const d of db.domains) {
  const root = lib.chapter(checkRoute('#topics/' + d.id));
  equalIDs(keys(root.groups), d.families.flatMap(k => lib.F[k].nodes), d.name);
  checkRoute('#sources/' + d.id);
}
for (const e of db.eras) {
  const page = lib.chapter(checkRoute('#era/' + e.id));
  equalIDs(keys(page.groups), e.nodes, e.id);
  for (const k of e.nodes) assert.equal(lib.N[k].era, e.id);
  for (const k of e.picks) assert.ok(e.nodes.includes(k));
  for (const g of page.groups) assert.ok(lib.domains[g.domain], g.title);
}
for (const f of lib.families) {
  const page = lib.chapter(checkRoute(familyPath(f)));
  equalIDs(keys(page.groups), f.nodes, f.title);
  for (const [i, g] of f.groups.entries()) {
    for (const k of g.nodes) {
      assert.equal(lib.N[k].family, f.id, k);
      assert.equal(lib.N[k].group, i, k);
    }
  }
}
for (const k of nodes) {
  const n = lib.N[k];
  assert.match(k, /^[a-zA-Z0-9_-]+$/);
  assert.equal(checkRoute('#node/' + k).id, n.id);
  for (const name of ['name', 'date', 'kind', 'how', 'limit']) present(n[name], k);
  assert.ok(n.refs.length, n.name);
  for (const id of n.refs) assert.ok(lib.S[id], id);
  for (const other of n.related) assert.ok(lib.N[other], other);
  assert.equal(n.date === '跨期', n.era === 'shared', n.name);
}
assert.equal(db.routes.length, 10);
for (const r of db.routes) {
  const page = lib.chapter(checkRoute('#compare/' + r.id));
  present(page.summary, r.title);
  for (const k of keys(page.groups)) assert.ok(lib.comparisons[k].includes(r));
}
assert.equal(db.bridges.length, 554);
for (const b of db.bridges) {
  present(b.relation, b.start);
  present(b.explain, b.end);
  for (const [a, z] of [[b.start, b.end], [b.end, b.start]]) {
    assert.ok(lib.pairings[a].some(x => x.to === z && x.relation === b.relation), a);
  }
}
assert.equal(lib.references.length, 494);
for (const [index, r] of lib.references.entries()) {
  assert.equal(r.num, index + 1);
  assert.equal(new URL(r.url).protocol, 'https:');
  assert.ok((r.uses.length || r.sections?.length) && lib.domains[r.domain], r.title);
  equalIDs(lib.search('#' + r.num), r.uses, 'Matches for ' + r.num);
  assert.deepEqual(lib.filterReferences(String(r.num)), [r]);
}
for (const [q, first] of Object.entries({
  Swarm: 'swarm', 蜂群: 'swarm', MCP: 'mcp', '模型上下文协议': 'mcp',
  'ReAct': 'react', '1943': 'goal', '资料 212': 'swarm', 'Agent Skills': 'skill'
})) assert.equal(lib.search(q)[0], first, q);
assert.deepEqual(lib.search('Swarm').slice(0, 2), ['swarm', 'parl']);
assert.ok(lib.search('2024.10').includes('swarm'));
assert.equal(lib.filterReferences('＃２１２', 'org')[0].id, 'swift');
assert.equal(lib.filterReferences('212', 'action').length, 0);
for (const k of picks) assert.ok(lib.N[k], k);
for (const bad of ['#node/__proto__', '#node/constructor', '#era/typo']) {
  assert.equal(lib.parse(bad).path, hashes.tree);
}
const svg = canopy(db);
equalIDs([...svg.matchAll(/data-point="([^"]+)"/g)].map(m => m[1]), nodes, 'Tree terminals');
assert.ok(!/NaN|undefined/.test(svg));
for (const d of db.tracks) assert.ok(svg.includes('href="#tree/' + d.id + '"'));
const index = file('index.html').toString();
for (const [, url] of index.matchAll(/(?:href|src)="([^"]+)"/g)) {
  if (url.startsWith('#') && url !== '#reading') checkRoute(url);
  else if (!url.startsWith('#') && url !== './' && !url.startsWith('https:')) {
    assert.ok(file(url.endsWith('/') ? url+'index.html' : url.split('?')[0]).length, url);
  }
}
for (const [, path] of file('assets/atlas.css').toString().matchAll(/url\(([^)]+)\)/g)) {
  assert.ok(file('assets/' + path).length, path);
}
for (const suffix of ['.md', '.opml', '-timeline.opml', '.html', '.png', '-timeline.png']) {
  assert.ok(file('agent-evolution' + suffix).length);
}
assert.equal(file('output/pdf/agent-evolution.pdf').subarray(0, 4).toString(), '%PDF');
assert.equal(file('output/agent-evolution-bundle.zip').subarray(0, 2).toString(), 'PK');
const cover = file('assets/cover.png');
assert.deepEqual([cover.readUInt32BE(16), cover.readUInt32BE(20)], [1200, 630]);
console.log('OK: 426 nodes · 13 periods + shared · 25 branches · 93 groups · 554 links · 10 comparisons · 494 references');
console.log('OK: routes, search, SVG terminals, cover and downloads');
