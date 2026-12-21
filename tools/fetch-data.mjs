// Descarga datos de PokeAPI (Gen 3, versión firered-leafgreen) y genera data/raw.json
const API = "https://pokeapi.co/api/v2";
const cache = new Map();
async function get(url) {
  if (cache.has(url)) return cache.get(url);
  for (let i = 0; i < 5; i++) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(r.status + " " + url);
      const j = await r.json();
      cache.set(url, j);
      return j;
    } catch (e) { if (i === 4) throw e; await new Promise(r => setTimeout(r, 500 * (i + 1))); }
  }
}
async function pool(items, n, fn) {
  const out = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); }
  }));
  return out;
}
const es = (names) => (names.find(n => n.language.name === "es") || names.find(n => n.language.name === "en")).name;
const VG = "firered-leafgreen";
const ids = Array.from({ length: 151 }, (_, i) => i + 1);

const mons = await pool(ids, 8, async (id) => {
  const [p, s, enc] = await Promise.all([get(`${API}/pokemon/${id}`), get(`${API}/pokemon-species/${id}`), get(`${API}/pokemon/${id}/encounters`)]);
  // tipos en Gen 3 (sin hada)
  let types = p.types.map(t => t.type.name);
  const pt = (p.past_types || []).filter(x => ["generation-i","generation-ii","generation-iii","generation-iv","generation-v"].includes(x.generation.name));
  if (pt.length) { const best = pt.sort((a,b)=>a.generation.name<b.generation.name?-1:1).pop(); types = best.types.map(t => t.type.name); }
  const stats = {}; p.stats.forEach(x => stats[x.stat.name] = x.base_stat);
  const abilities = p.abilities.filter(a => !a.is_hidden).map(a => a.ability.name);
  const lvl = [], machines = [], egg = [], tutor = [];
  for (const m of p.moves) {
    for (const d of m.version_group_details) {
      if (d.version_group.name !== VG) continue;
      const mm = d.move_learn_method.name;
      if (mm === "level-up") lvl.push([d.level_learned_at, m.move.name]);
      else if (mm === "machine") machines.push(m.move.name);
      else if (mm === "egg") egg.push(m.move.name);
      else if (mm === "tutor") tutor.push(m.move.name);
    }
  }
  lvl.sort((a, b) => a[0] - b[0]);
  const places = [];
  for (const e of enc) for (const v of e.version_details) {
    if (!["firered", "leafgreen"].includes(v.version.name)) continue;
    for (const d of v.encounter_details) places.push({ a: e.location_area.name, v: v.version.name, m: d.method.name, min: d.min_level, max: d.max_level, c: d.chance });
  }
  const gen = s.genera.find(g => g.language.name === "es") || s.genera.find(g => g.language.name === "en");
  const flav = s.flavor_text_entries.filter(f => f.language.name === "es" && ["firered","leafgreen"].includes(f.version.name));
  const flavAny = s.flavor_text_entries.filter(f => f.language.name === "es");
  const desc = (flav[0] || flavAny[flavAny.length - 1] || {}).flavor_text?.replace(/[\n\f]/g, " ") || "";
  return { id, slug: p.name, name: es(s.names), genus: gen?.genus || "", types, stats, abilities, height: p.height, weight: p.weight,
    chain: s.evolution_chain.url, evolvesFrom: s.evolves_from_species?.url.split("/").filter(Boolean).pop() || null, lvl, machines, egg, tutor, places, desc,
    captureRate: s.capture_rate, baseExp: p.base_experience, growth: s.growth_rate.name, eggGroups: s.egg_groups.map(g=>g.name), hatch: s.hatch_counter };
});

// cadenas de evolución
const chainUrls = [...new Set(mons.map(m => m.chain))];
const chains = await pool(chainUrls, 8, u => get(u));
const evo = {};
function walk(node, from) {
  const id = +node.species.url.split("/").filter(Boolean).pop();
  const out = { id, to: [] };
  for (const n of node.evolves_to) {
    const d = n.evolution_details[0] || {};
    const cond = [];
    if (d.min_level) cond.push("nivel " + d.min_level);
    if (d.item) cond.push("piedra/objeto: " + d.item.name);
    if (d.trigger?.name === "trade") cond.push("intercambio" + (d.held_item ? " con " + d.held_item.name : ""));
    if (d.min_happiness) cond.push("felicidad alta");
    if (!cond.length) cond.push(d.trigger?.name || "?");
    const child = walk(n, id); child.how = cond.join(", "); out.to.push(child);
  }
  return out;
}
for (const c of chains) { const t = walk(c.chain); const flat = []; (function f(n){ flat.push(n.id); n.to.forEach(f); })(t); flat.filter(i => i <= 151).forEach(i => evo[i] = t); }

// movimientos
const moveSlugs = new Set(); mons.forEach(m => { m.lvl.forEach(x => moveSlugs.add(x[1])); [m.machines, m.egg, m.tutor].forEach(a => a.forEach(s => moveSlugs.add(s))); });
const VGID = (await get(`${API}/version-group/${VG}`)).id;
const moves = {};
await pool([...moveSlugs], 8, async (slug) => {
  const m = await get(`${API}/move/${slug}`);
  let type = m.type.name, power = m.power, acc = m.accuracy, pp = m.pp;
  const pv = (m.past_values || []).map(x => ({ ...x, id: +x.version_group.url.split("/").filter(Boolean).pop() })).filter(x => x.id >= VGID).sort((a, b) => a.id - b.id)[0];
  if (pv) { if (pv.type) type = pv.type.name; if (pv.power !== null && pv.power !== undefined) power = pv.power; if (pv.accuracy !== null && pv.accuracy !== undefined) acc = pv.accuracy; if (pv.pp !== null && pv.pp !== undefined) pp = pv.pp; }
  let tm = null;
  const mach = (m.machines || []).find(x => x.version_group.name === VG);
  if (mach) { const mj = await get(mach.machine.url); tm = mj.item.name; }
  moves[slug] = { n: es(m.names), t: type, p: power, a: acc, pp, tm };
});

// ability names
const abSlugs = [...new Set(mons.flatMap(m => m.abilities))];
const abilities = {};
await pool(abSlugs, 8, async (s) => { const a = await get(`${API}/ability/${s}`); abilities[s] = es(a.names); });

const { writeFileSync } = await import("node:fs");
writeFileSync(new URL("../data/raw.json", import.meta.url), JSON.stringify({ mons, evo, moves, abilities }));
console.log("ok", mons.length, Object.keys(moves).length, Object.keys(abilities).length);
