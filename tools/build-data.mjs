import { readFileSync, writeFileSync } from "node:fs";
const raw = JSON.parse(readFileSync(new URL("../data/raw.json", import.meta.url)));
const LOC = {
  "pallet-town":"Pueblo Paleta","viridian-city":"Ciudad Verde","cerulean-city":"Ciudad Celeste","vermilion-city":"Ciudad Carmín","celadon-city":"Ciudad Azulona",
  "fuchsia-city":"Ciudad Fucsia","cinnabar-island":"Isla Canela","saffron-city":"Ciudad Azafrán","viridian-forest":"Bosque Verde","mt-moon":"Monte Moon",
  "rock-tunnel":"Túnel Roca","kanto-power-plant":"Central Energía","seafoam-islands":"Islas Espuma","kanto-victory-road-2":"Calle Victoria","kanto-safari-zone":"Zona Safari",
  "pokemon-tower":"Torre Pokémon","pokemon-mansion":"Mansión Pokémon","cerulean-cave":"Cueva Celeste","digletts-cave":"Cueva Diglett","ss-anne":"S.S. Anne",
  "kanto-underground-path":"Paso Subterráneo","kanto-pokecenter":"Centro Pokémon","celadon-city-prize-corner":"Casino Azulona (premios)","celadon-city-celadon-mansion":"Mansión Azulona",
  "saffron-city-fighting-dojo":"Dojo de Ciudad Azafrán","saffron-city-silph-co-7f":"Silph S.A.","cinnabar-island-cinnabar-lab":"Laboratorio de Isla Canela",
  "kanto-pokecenter-area":"Centro Pokémon","mt-ember":"Monte Ascuas","kindle-road":"Camino Ardiente","treasure-beach":"Playa Tesoro","cape-brink":"Cabo Límite","bond-bridge":"Puente Unión",
  "berry-forest":"Bosque Baya","five-isle-meadow":"Prado Isla Cinco","water-path":"Camino Agua","ruin-valley":"Valle Ruinas","canyon-entrance":"Entrada del Cañón","sevault-canyon":"Cañón Sevault",
  "icefall-cave":"Cueva Helada","lost-cave":"Cueva Perdida","kanto-altering-cave":"Cueva Cambiante","resort-gorgeous":"Resort Magnífico","water-labyrinth":"Laberinto Agua",
  "memorial-pillar":"Pilar Memorial","outcast-island":"Isla Paria","green-path":"Camino Verde","trainer-tower":"Torre Entrenador","tanoby-ruins":"Ruinas Tanoba",
  "one-island":"Isla Uno","four-island":"Isla Cuatro","five-island":"Isla Cinco","pattern-bush":"Matorral Patrón"
};
const KEYS = Object.keys(LOC).sort((a,b)=>b.length-a.length);
function loc(slug) {
  let m = slug.match(/^kanto-route-(\d+)/); if (m) return "Ruta " + m[1];
  m = slug.match(/^kanto-sea-route-(\d+)/); if (m) return "Ruta " + m[1] + " (mar)";
  if (LOC[slug]) return LOC[slug];
  for (const k of KEYS) if (slug === k || slug.startsWith(k + "-")) return LOC[k];
  return slug.replace(/-area$/, "").replace(/-/g, " ");
}
const METH = { walk:"Hierba / cueva", surf:"Surf", "old-rod":"Caña Vieja", "good-rod":"Caña Buena", "super-rod":"Supercaña", "rock-smash":"Golpe Roca", gift:"Regalo", static:"Encuentro único", "npc-trade":"Intercambio con NPC", pokeflute:"Flauta Poké" };
const ITEM = { "water-stone":"Piedra Agua","thunder-stone":"Piedra Trueno","fire-stone":"Piedra Fuego","leaf-stone":"Piedra Hoja","moon-stone":"Piedra Lunar" };

const keep = new Set(Array.from({length:151},(_,i)=>i+1));
function prune(n) { return { id:n.id, how:(n.how||"").replace(/piedra\/objeto: (.+)/, (_, s)=>ITEM[s]||s).replace(/^nivel/,"nivel"), to:n.to.filter(c=>keep.has(c.id)).map(prune) }; }
const seen = new Set(); const evoOut = {};
for (const [id, t] of Object.entries(raw.evo)) { const root = t.id; if (!evoOut[root]) evoOut[root] = prune(t); evoOut[id] = root; }
// evoOut[id] = root id (number) for non-roots; for roots object. Normalise: root map
const evoRoot = {}; const evoTrees = {};
for (const [id, v] of Object.entries(raw.evo)) {
  let t = prune(v);
  if (t.id > 151) { // la forma bebé es de otra generación: la cadena empieza en el primer Pokémon de Kanto
    if (t.to.length === 1) { t = t.to[0]; t.how = ""; }
    else { evoRoot[id] = +id; if (!evoTrees[id]) evoTrees[id] = { id: +id, how: "", to: [] }; continue; }
  }
  evoRoot[id] = t.id; if (!evoTrees[t.id]) evoTrees[t.id] = t;
}

const mons = raw.mons.map(m => {
  const groups = new Map();
  for (const p of m.places) {
    if (!METH[p.m]) continue;
    const name = loc(p.a); const key = name + "|" + p.m;
    if (!groups.has(key)) groups.set(key, { l:name, m:METH[p.m], fr:null, lg:null });
    const g = groups.get(key); const side = p.v === "firered" ? "fr" : "lg";
    const e = g[side] || (g[side] = { min:99, max:0, c:0 });
    e.min = Math.min(e.min, p.min); e.max = Math.max(e.max, p.max); e.c = Math.min(100, e.c + (p.c||0));
  }
  const places = [...groups.values()].map(g => ({ l:g.l, m:g.m, fr:g.fr && [g.fr.min,g.fr.max,g.fr.c], lg:g.lg && [g.lg.min,g.lg.max,g.lg.c] }));
  const inFR = places.some(p=>p.fr), inLG = places.some(p=>p.lg);
  const s = m.stats;
  return { id:m.id, n:m.name, g:m.genus, t:m.types, s:[s.hp,s.attack,s.defense,s["special-attack"],s["special-defense"],s.speed], ab:m.abilities.map(a=>raw.abilities[a]),
    h:m.height/10, w:m.weight/10, d:m.desc, lv:m.lvl, mt:m.machines, eg:m.egg, tu:m.tutor, pl:places, cr:m.captureRate, grow:m.growth, eggs:m.eggGroups, ex: inFR&&!inLG?"fr":inLG&&!inFR?"lg":null, evoRoot:evoRoot[m.id] };
});
const moves = {}; for (const [k,v] of Object.entries(raw.moves)) moves[k] = { n:v.n, t:v.t, p:v.p, a:v.a, pp:v.pp, tm:v.tm && v.tm.replace(/^tm/i,"MT").replace(/^hm/i,"MO") };
writeFileSync(new URL("../data/dex.js", import.meta.url), "window.DEX=" + JSON.stringify({ mons, moves, evo:evoTrees }) + ";");
console.log("exclusivos FR:", mons.filter(m=>m.ex==="fr").map(m=>m.n).join(", "));
console.log("exclusivos LG:", mons.filter(m=>m.ex==="lg").map(m=>m.n).join(", "));
console.log("sin lugar:", mons.filter(m=>!m.pl.length).map(m=>m.n).join(", "));
console.log("lugares sin traducir:", [...new Set(mons.flatMap(m=>m.pl.map(p=>p.l)).filter(l=>/[a-z]+ [a-z]+/.test(l)&&!/[A-ZÁÉÍÓÚ]/.test(l[0])))].join(", "));
