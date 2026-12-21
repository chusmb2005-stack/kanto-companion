"use strict";
(() => {
const D = window.DEX, S = window.STATIC;
const MONS = D.mons, BYID = Object.fromEntries(MONS.map(m => [m.id, m]));
const VER = { fr: "Rojo Fuego", lg: "Verde Hoja" };
const SPR = id => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-iii/firered-leafgreen/${id}.png`;
const BADGE_COL = ["#B8A038","#5C8FE8","#F5C832","#6FBF4A","#A04DB0","#F2709A","#E8622C","#D6B05A"];
const BADGES = ["Roca","Cascada","Trueno","Arcoíris","Alma","Pantano","Volcán","Tierra"];

/* ---------- utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (k.startsWith("aria-") && typeof v === "boolean") { el.setAttribute(k, String(v)); continue; }
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "text") el.textContent = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "style") el.style.cssText = v;
    else if (v === true) el.setAttribute(k, "");
    else el.setAttribute(k, v);
  }
  for (const k of kids.flat(Infinity)) if (k != null && k !== false) el.append(k.nodeType ? k : document.createTextNode(k));
  return el;
}
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const num = n => String(n).padStart(3, "0");
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 2200); }
const typeChip = (t, sm) => h("span", { class: `tp t-${t}${sm ? " sm" : ""}`, text: S.typeEs[t] });
const sprite = (id, cls) => h("img", { src: SPR(id), alt: "", width: 64, height: 64, loading: "lazy", class: cls, onerror: e => { e.target.style.visibility = "hidden"; } });
const eff = (att, def) => def.reduce((m, d) => m * (S.chart[att]?.[d] ?? 1), 1);
const fmt = x => x === 0 ? "0" : x === .25 ? "¼" : x === .5 ? "½" : String(x);

/* ---------- estado ---------- */
const KEY = "kanto-companion.v1";
const def = () => ({ ver: "fr", theme: "auto", badges: {}, tasks: {}, caught: {}, team: [], notes: "" });
let st = def();
try { st = { ...def(), ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { /* usa valores por defecto */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { toast("No se puede guardar en este navegador"); } };
function applyTheme() { document.documentElement.dataset.theme = st.theme === "auto" ? "" : st.theme; if (st.theme === "auto") delete document.documentElement.dataset.theme; $("#verTag").textContent = "Versión: " + VER[st.ver]; }

/* ---------- ruteo ---------- */
const main = $("#main");
const VIEWS = { ruta: viewRuta, dex: viewDex, equipo: viewEquipo, mas: viewMas };
const TITLES = { ruta: "Ruta", dex: "Pokédex", equipo: "Equipo", mas: "Más" };
function route(focus) {
  const tab = (location.hash.match(/^#\/(\w+)/) || [, "ruta"])[1];
  const name = VIEWS[tab] ? tab : "ruta";
  document.querySelectorAll(".tabs a").forEach(a => a.dataset.tab === name ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  main.replaceChildren(VIEWS[name]());
  document.title = `${TITLES[name]} · Kanto Companion`;
  if (focus) { main.focus({ preventScroll: true }); window.scrollTo(0, 0); }
}
window.addEventListener("hashchange", () => route(true));

/* ---------- ruta ---------- */
function stopProgress(s) { const done = s.tasks.filter((_, i) => st.tasks[s.id + ":" + i]).length; return [done, s.tasks.length]; }
function recommend(team) {
  const rows = S.types.map(t => ({ t, v: team.reduce((a, [id]) => a + eff(t, BYID[id].t), 0) / team.length }));
  rows.sort((a, b) => b.v - a.v);
  return { good: rows.filter(r => r.v >= 1.25).slice(0, 4), bad: rows.filter(r => r.v <= .6).slice(-3).reverse() };
}
function teamBlock(team) {
  const rec = recommend(team);
  return h("div", { class: "stack", style: "gap:.6rem" },
    h("div", { class: "team" }, team.map(([id, lv]) => h("button", { class: "mem", onclick: () => openMon(id), "aria-label": `${BYID[id].n}, nivel ${lv}` },
      sprite(id), h("span", { text: BYID[id].n }), h("span", { class: "lv", text: "Nv. " + lv })))),
    h("div", { class: "rec" }, h("strong", { text: "Pega fuerte con:" }), rec.good.length ? rec.good.map(r => typeChip(r.t, true)) : h("span", { class: "muted", text: "ningún tipo destaca" })),
    rec.bad.length ? h("div", { class: "rec" }, h("strong", { text: "Evita:" }), rec.bad.map(r => typeChip(r.t, true))) : null);
}
function gymPanel(s) {
  const g = s.gym; const bi = BADGES.indexOf(g.badge.replace("Medalla ", ""));
  return h("div", { class: "gympanel", style: `--c:${BADGE_COL[bi]}` },
    h("header", {}, h("h3", { text: g.leader }), typeChip(g.type), h("span", { class: "muted", text: `${g.badge} · ${g.reward}` })),
    teamBlock(g.team), h("p", { text: g.tip }),
    h("label", { class: "chk" }, h("input", { type: "checkbox", checked: !!st.badges[bi], onchange: e => { st.badges[bi] = e.target.checked; save(); route(); } }), h("span", { text: `Tengo la ${g.badge}` })));
}
function viewRuta() {
  const caught = Object.values(st.caught).filter(Boolean).length, nb = Object.values(st.badges).filter(Boolean).length;
  const root = h("div", {});
  root.append(h("section", { class: "hero" },
    h("h1", { text: "Tu camino por Kanto" }),
    h("div", { class: "counts" }, h("div", {}, h("b", { text: `${nb}/8` }), " ", h("span", { text: "medallas" })), h("div", {}, h("b", { text: `${caught}/151` }), " ", h("span", { text: "en la Pokédex" }))),
    h("div", { class: "bar", role: "progressbar", "aria-valuemin": 0, "aria-valuemax": 151, "aria-valuenow": caught, "aria-label": "Pokémon capturados" }, h("i", { style: `width:${caught / 151 * 100}%` })),
    h("div", { class: "medals", role: "group", "aria-label": "Medallas" }, BADGES.map((b, i) => h("button", { class: "medal", style: `--c:${BADGE_COL[i]}`, "aria-pressed": !!st.badges[i], "aria-label": `Medalla ${b}`, title: `Medalla ${b}`,
      onclick: () => { st.badges[i] = !st.badges[i]; save(); route(); } }, medalSvg()))),
    h("p", { text: "Marca lo que vas haciendo. Se guarda en este dispositivo y funciona sin conexión." })));
  const list = h("ol", { class: "route" });
  let n = 0;
  const firstPending = S.stops.find(s => { const [d, t] = stopProgress(s); return d < t; });
  for (const s of S.stops) {
    n++; const [d, t] = stopProgress(s);
    const det = h("details", { open: firstPending === s });
    det.append(h("summary", {}, h("h3", { text: s.name }), h("span", { class: "sub", text: s.kind }), h("span", { class: "frac", "aria-label": `${d} de ${t} hechas`, text: `${d}/${t}` })));
    const body = h("div", { class: "body" });
    body.append(h("ul", { class: "tasks" }, s.tasks.map((tk, i) => h("li", {}, h("label", {}, h("input", { type: "checkbox", checked: !!st.tasks[s.id + ":" + i],
      onchange: e => { st.tasks[s.id + ":" + i] = e.target.checked; save(); const [dd, tt] = stopProgress(s); det.querySelector(".frac").textContent = `${dd}/${tt}`; li.classList.toggle("done", dd === tt); } }), h("span", { text: tk }))))));
    if (s.gym) body.append(gymPanel(s));
    if (s.elite) for (const e of s.elite) body.append(h("div", { class: "gympanel" }, h("header", {}, h("h3", { text: e.leader }), typeChip(e.type)), teamBlock(e.team), h("p", { text: e.tip })));
    if (s.note) body.append(h("p", { class: "note", text: s.note }));
    det.append(body);
    const li = h("li", { class: "stop" + (s.gym || s.elite ? " gym" : "") + (d === t ? " done" : "") }, h("div", { class: "node", "aria-hidden": "true" }, h("span", { text: n })), det);
    list.append(li);
  }
  root.append(list);
  return root;
}
function medalSvg() { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true");
  s.innerHTML = '<path d="M12 2l3 6.5 7 .9-5.1 4.9 1.3 7L12 17.8 5.8 21.3l1.3-7L2 9.4l7-.9z" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>'; return s; }

/* ---------- Pokédex ---------- */
const filt = { q: "", type: "", missing: false, mine: false };
function viewDex() {
  const root = h("div", {});
  const info = h("p", { class: "muted", "aria-live": "polite" });
  const grid = h("ul", { class: "grid" });
  const draw = () => {
    const q = norm(filt.q.trim());
    const list = MONS.filter(m => (!q || norm(m.n).includes(q) || String(m.id) === q) && (!filt.type || m.t.includes(filt.type)) && (!filt.missing || !st.caught[m.id]) && (!filt.mine || !m.ex || m.ex === st.ver));
    info.textContent = `${list.length} Pokémon`;
    grid.replaceChildren(...list.map(m => h("li", {}, h("button", { class: "tile" + (st.caught[m.id] ? " got" : ""), onclick: () => openMon(m.id), "aria-label": `${m.n}, número ${m.id}${st.caught[m.id] ? ", capturado" : ""}` },
      sprite(m.id), h("span", { class: "num", text: "Nº " + num(m.id) }), h("span", { class: "nm", text: m.n }),
      st.caught[m.id] ? h("span", { class: "got-dot", "aria-hidden": "true", text: "✓" }) : null,
      m.ex ? h("span", { class: "vx", "aria-hidden": "true", text: m.ex === "fr" ? "RF" : "VH" }) : null))));
    if (!list.length) grid.replaceChildren(h("li", { class: "empty", text: "Ningún Pokémon coincide. Prueba con otro nombre o quita algún filtro." }));
  };
  root.append(h("h1", { text: "Pokédex de Kanto", style: "margin-bottom:.8rem" }),
    h("div", { class: "toolbar" },
      h("label", { class: "field" }, "Buscar por nombre o número", h("input", { type: "search", value: filt.q, oninput: e => { filt.q = e.target.value; draw(); }, autocomplete: "off" })),
      h("label", { class: "field" }, "Tipo", h("select", { onchange: e => { filt.type = e.target.value; draw(); } }, h("option", { value: "", text: "Todos" }), S.types.map(t => h("option", { value: t, text: S.typeEs[t], selected: filt.type === t })))),
      h("div", { class: "checks" },
        h("label", { class: "chk" }, h("input", { type: "checkbox", checked: filt.missing, onchange: e => { filt.missing = e.target.checked; draw(); } }), "Solo los que me faltan"),
        h("label", { class: "chk" }, h("input", { type: "checkbox", checked: filt.mine, onchange: e => { filt.mine = e.target.checked; draw(); } }), `Ocultar exclusivos de ${st.ver === "fr" ? VER.lg : VER.fr}`))),
    info, grid);
  draw(); return root;
}

/* ---------- ficha de Pokémon ---------- */
const sheet = $("#sheet");
sheet.addEventListener("click", e => { if (e.target === sheet) sheet.close(); });
let lastFocus = null;
function openMon(id, tab = "info") {
  if (!sheet.open) { lastFocus = document.activeElement; sheet.showModal(); }
  const m = BYID[id];
  const close = h("button", { class: "btn small", onclick: () => sheet.close(), text: "Cerrar" });
  const body = h("div", { class: "scroll" });
  const seg = h("div", { class: "seg", role: "group", "aria-label": "Apartados de la ficha" }, [["info", "Datos"], ["donde", "Dónde"], ["mov", "Movimientos"]].map(([k, l]) => h("button", { "aria-pressed": tab === k, onclick: () => openMon(id, k), text: l })));
  const prev = id > 1 ? h("button", { class: "btn small ghost", onclick: () => openMon(id - 1, tab), "aria-label": "Pokémon anterior", text: "‹" }) : null;
  const next = id < 151 ? h("button", { class: "btn small ghost", onclick: () => openMon(id + 1, tab), "aria-label": "Pokémon siguiente", text: "›" }) : null;
  body.append(h("div", { class: "id" }, sprite(id), h("div", { class: "stack", style: "gap:.4rem" },
      h("div", { class: "row" }, m.t.map(t => typeChip(t))), h("span", { class: "muted", text: m.g }),
      h("label", { class: "chk" }, h("input", { type: "checkbox", checked: !!st.caught[id], onchange: e => { st.caught[id] = e.target.checked; save(); toast(e.target.checked ? `${m.n} registrado` : `${m.n} quitado`); } }), "Lo tengo capturado"))),
    seg, tab === "info" ? tabInfo(m) : tab === "donde" ? tabDonde(m) : tabMov(m));
  sheet.replaceChildren(h("div", { class: "sheet" }, h("header", {}, prev, h("h2", { id: "sheetTitle" }, h("span", { class: "px", text: num(id) + " " }), m.n), next, close), body));
  body.focus?.();
}
sheet.addEventListener("close", () => { const y = scrollY; const tabNow = document.querySelector(".tabs [aria-current]")?.dataset.tab; if (tabNow !== "mas") { route(); scrollTo(0, y); } if (lastFocus && lastFocus.isConnected) lastFocus.focus(); else main.focus({ preventScroll: true }); });
function tabInfo(m) {
  const wrap = h("div", { class: "stack" });
  wrap.append(h("p", { text: m.d || "Sin descripción." }));
  wrap.append(h("div", {}, S.statNames.map(([k, l], i) => h("div", { class: "stat" }, h("span", { text: l }), h("b", { text: m.s[i] }), h("div", { class: "bar", "aria-hidden": "true" }, h("i", { style: `width:${Math.min(100, m.s[i] / 160 * 100)}%` })))),
    h("p", { class: "muted", style: "margin-top:.4rem", text: `Total ${m.s.reduce((a, b) => a + b, 0)}` })));
  wrap.append(h("p", {}, h("strong", { text: "Habilidad: " }), m.ab.join(" o ") || "—", h("br"), h("strong", { text: "Altura y peso: " }), `${m.h} m · ${m.w} kg`));
  // debilidades
  const rows = S.types.map(t => [t, eff(t, m.t)]);
  const grp = (f, label) => { const r = rows.filter(([, v]) => f(v)); return r.length ? h("div", { class: "rec" }, h("strong", { text: label }), r.map(([t, v]) => h("span", {}, typeChip(t, true), v !== 1 ? ` ${fmt(v)}` : ""))) : null; };
  wrap.append(h("div", { class: "stack", style: "gap:.5rem" }, h("h3", { text: "Recibe daño de" }), grp(v => v > 1, "Débil:"), grp(v => v < 1 && v > 0, "Resiste:"), grp(v => v === 0, "Inmune:")));
  wrap.append(h("div", {}, h("h3", { text: "Evolución" }), evoTree(m)));
  wrap.append(h("p", { class: "muted", text: `Ratio de captura ${m.cr}/255 · Crecimiento ${({ "medium-slow": "medio-lento", medium: "medio", slow: "lento", fast: "rápido", "slow-then-very-fast": "irregular", "fast-then-very-slow": "irregular" })[m.grow] || m.grow}` }));
  return wrap;
}
function evoTree(m) {
  const tree = D.evo[m.evoRoot];
  const node = n => h("li", {}, n.how ? h("div", { class: "muted", style: "font-size:.82rem", text: "↳ " + n.how }) : null,
    h("button", { class: "evo-b btn small ghost", "aria-current": n.id === m.id ? "true" : null, onclick: () => openMon(n.id, "info") }, h("img", { src: SPR(n.id), alt: "", width: 40, height: 40, style: "image-rendering:pixelated" }), `${num(n.id)} ${BYID[n.id].n}`),
    n.to.length ? h("ul", {}, n.to.map(node)) : null);
  if (!tree || !tree.to.length) return h("p", { class: "muted", text: "No evoluciona." });
  return h("div", { class: "evotree" }, h("ul", { style: "border:0;padding:0" }, node(tree)));
}
function tabDonde(m) {
  const mine = st.ver, other = mine === "fr" ? "lg" : "fr";
  const list = m.pl.filter(p => p[mine]);
  const wrap = h("div", { class: "stack" });
  if (m.ex) wrap.append(h("p", { class: "note", text: m.ex === mine ? `Solo aparece en ${VER[m.ex]}. Tienes suerte: es de tu versión.` : `Solo aparece en ${VER[m.ex]}. En tu versión (${VER[mine]}) tendrás que intercambiarlo.` }));
  if (list.length) {
    wrap.append(h("table", { class: "tbl" }, h("thead", {}, h("tr", {}, h("th", { text: "Lugar" }), h("th", { text: "Cómo" }), h("th", { text: "Nivel" }), h("th", { text: "%" }))),
      h("tbody", {}, list.sort((a, b) => b[mine][2] - a[mine][2]).map(p => h("tr", {}, h("td", { text: p.l }), h("td", { text: p.m }), h("td", { class: "n", text: p[mine][0] === p[mine][1] ? p[mine][0] : `${p[mine][0]}–${p[mine][1]}` }), h("td", { class: "n", text: p[mine][2] ? p[mine][2] + "%" : "—" }))))));
  } else if (m.evoRoot !== m.id) {
    wrap.append(h("p", { text: "No aparece en estado salvaje en tu versión. Consíguelo evolucionando a sus formas anteriores." }));
  } else wrap.append(h("p", { text: m.id === 151 ? "Mew solo se consigue con un evento especial. En Rojo Fuego no es capturable de forma normal." : "No he encontrado capturas salvajes de este Pokémon en tu versión. Puede ser un regalo, un intercambio o una evolución." }));
  const others = m.pl.filter(p => p[other] && !p[mine]);
  if (others.length) wrap.append(h("details", { class: "dim" }, h("summary", { text: `Solo en ${VER[other]} (${others.length})` }), h("ul", {}, others.map(p => h("li", { text: `${p.l} · ${p.m} · Nv. ${p[other][0]}${p[other][1] !== p[other][0] ? "–" + p[other][1] : ""}` })))));
  wrap.append(h("p", { class: "muted", text: "Porcentajes y niveles vienen de PokeAPI. En las rutas con varias zonas se muestran sumadas." }));
  return wrap;
}
function moveRow(slug, lv) {
  const mv = D.moves[slug]; if (!mv) return null;
  const cls = mv.p == null ? "Est." : S.specialTypes.includes(mv.t) ? "Esp." : "Fís.";
  return h("tr", {}, lv !== undefined ? h("td", { class: "n", text: lv || "—" }) : null, h("td", { text: mv.n }), h("td", {}, typeChip(mv.t, true)), h("td", { text: cls }), h("td", { class: "n", text: mv.p ?? "—" }), h("td", { class: "n", text: mv.a ?? "—" }), lv === undefined ? h("td", { class: "n", text: mv.tm || "" }) : null);
}
function tabMov(m) {
  const head = lv => h("thead", {}, h("tr", {}, lv ? h("th", { text: "Nv." }) : null, h("th", { text: "Movimiento" }), h("th", { text: "Tipo" }), h("th", { text: "Clase" }), h("th", { text: "Pot." }), h("th", { text: "Prec." }), lv ? null : h("th", { text: "MT/MO" })));
  const wrap = h("div", { class: "stack" });
  wrap.append(h("h3", { text: "Por nivel" }), h("div", { style: "overflow:auto" }, h("table", { class: "tbl" }, head(true), h("tbody", {}, m.lv.map(([l, s]) => moveRow(s, l))))));
  if (m.mt.length) wrap.append(h("h3", { text: "Por MT y MO" }), h("div", { style: "overflow:auto" }, h("table", { class: "tbl" }, head(false), h("tbody", {}, m.mt.map(s => moveRow(s)).sort((a, b) => a.lastChild.textContent.localeCompare(b.lastChild.textContent))))));
  if (m.eg.length) wrap.append(h("h3", { text: "Movimientos huevo" }), h("div", { class: "rec" }, m.eg.map(s => h("span", { class: "pill", text: D.moves[s]?.n || s }))));
  if (m.tu.length) wrap.append(h("h3", { text: "Tutor de movimientos" }), h("div", { class: "rec" }, m.tu.map(s => h("span", { class: "pill", text: D.moves[s]?.n || s }))));
  wrap.append(h("p", { class: "muted", text: "Clase: Fís. = físico, Esp. = especial, Est. = estado. En Gen 3 la clase depende del tipo del movimiento, no del movimiento. Potencia y precisión vienen de PokeAPI con ajustes de la generación." }));
  return wrap;
}

/* ---------- equipo ---------- */
function openPicker(slot) {
  if (!sheet.open) { lastFocus = document.activeElement; sheet.showModal(); }
  const ul = h("ul", {});
  const draw = q => { q = norm(q); ul.replaceChildren(...MONS.filter(m => !q || norm(m.n).includes(q) || String(m.id) === q).map(m => h("li", {}, h("button", { onclick: () => { st.team[slot] = m.id; st.team = st.team.filter(Boolean); save(); sheet.close(); },
    "aria-label": m.n }, sprite(m.id), h("span", { class: "px", text: num(m.id) }), h("strong", { text: m.n }), h("span", { class: "row" }, m.t.map(t => typeChip(t, true))))))); };
  const input = h("input", { type: "search", "aria-label": "Buscar Pokémon", placeholder: "Buscar por nombre o número", oninput: e => draw(e.target.value), autocomplete: "off" });
  sheet.replaceChildren(h("div", { class: "sheet" }, h("header", {}, h("h2", { id: "sheetTitle", text: "Añadir al equipo" }), h("button", { class: "btn small", onclick: () => sheet.close(), text: "Cerrar" })), h("div", { class: "scroll picker" }, input, ul)));
  draw(""); input.focus();
}
function viewEquipo() {
  const root = h("div", { class: "stack" });
  root.append(h("h1", { text: "Tu equipo" }), h("p", { class: "muted", text: "Elige hasta 6 Pokémon y mira qué tipos os hacen daño y contra qué os falta ataque." }));
  const slots = h("div", { class: "slots" });
  for (let i = 0; i < 6; i++) {
    const id = st.team[i];
    if (!id) { slots.append(h("div", { class: "slot" }, h("button", { class: "add", onclick: () => openPicker(i), text: "+ Añadir Pokémon" }))); continue; }
    const m = BYID[id]; const weak = S.types.map(t => [t, eff(t, m.t)]).filter(([, v]) => v > 1);
    slots.append(h("div", { class: "slot full" }, h("div", { class: "top" }, sprite(id), h("div", { class: "who" }, h("strong", { text: m.n }), h("div", { class: "row" }, m.t.map(t => typeChip(t, true)))),
      h("button", { class: "btn small ghost", onclick: () => openMon(id), text: "Ver" }),
      h("button", { class: "btn small ghost", "aria-label": `Quitar a ${m.n}`, onclick: () => { st.team.splice(i, 1); save(); route(); }, text: "Quitar" })),
      h("div", { class: "weak" }, h("span", { text: "Débil a:" }), weak.length ? weak.map(([t, v]) => h("span", {}, typeChip(t, true), ` ${fmt(v)}`)) : "nada")));
  }
  root.append(slots);
  const team = st.team.map(id => BYID[id]);
  if (team.length) {
    const rows = S.types.map(t => { const ef = team.map(m => eff(t, m.t)); return { t, weak: ef.filter(v => v > 1), res: ef.filter(v => v < 1) }; });
    const holes = rows.filter(r => r.weak.length >= 2 && r.res.length === 0).map(r => r.t);
    const noCover = S.types.filter(t => !team.some(m => m.t.some(a => eff(a, [t]) > 1)));
    if (holes.length) root.append(h("div", { class: "alert" }, h("strong", { text: "Punto débil del equipo: " }), "dos o más Pokémon reciben daño extra y ninguno resiste ", holes.map(t => typeChip(t, true)).flatMap(c => [c, " "]), "."));
    if (noCover.length) root.append(h("div", { class: "alert" }, h("strong", { text: "Sin ataque efectivo contra: " }), noCover.map(t => typeChip(t, true)).flatMap(c => [c, " "]), "Solo cuento los tipos de tus Pokémon; los movimientos de otros tipos también ayudan."));
    root.append(h("h2", { text: "Defensa por tipo de ataque" }),
      h("div", { class: "cov" }, rows.map(r => h("div", { class: "covrow" }, typeChip(r.t, true), h("div", { class: "covbars", role: "img", "aria-label": `${r.t}: débiles ${r.weak.length}, resisten ${r.res.length}` },
        r.weak.map(v => h("span", { class: "w", text: v === 4 ? "4×" : "2×" })), r.res.map(v => h("span", { class: "r", text: v === 0 ? "0" : "½" })), !r.weak.length && !r.res.length ? h("span", { class: "muted", text: "neutro" }) : null)))),
      h("p", { class: "muted", text: "Rojo: Pokémon débiles. Verde: resisten o son inmunes." }));
  }
  return root;
}

/* ---------- más ---------- */
const panel = (title, ...kids) => h("details", { class: "panel" }, h("summary", { text: title }), h("div", { class: "in" }, kids));
function matrixPanel() {
  const tbl = h("table", { "aria-label": "Tabla de tipos: filas atacan, columnas defienden" });
  tbl.append(h("thead", {}, h("tr", {}, h("th", {}), S.types.map(t => h("th", { scope: "col" }, typeChip(t, true))))));
  tbl.append(h("tbody", {}, S.types.map(a => h("tr", {}, h("th", { class: "row", scope: "row" }, typeChip(a, true)), S.types.map(d => { const v = S.chart[a]?.[d] ?? 1;
    return h("td", { class: v === 2 ? "x2" : v === .5 ? "x05" : v === 0 ? "x0" : "", title: `${S.typeEs[a]} → ${S.typeEs[d]}: ×${v}`, text: v === 1 ? "" : v === 2 ? "2" : v === .5 ? "½" : "0" }); })))));
  return panel("Tabla de tipos", h("p", { text: "Las filas atacan, las columnas defienden. Verde: muy efectivo. Amarillo: poco efectivo. Negro: no afecta." }), h("div", { class: "matrix" }, tbl),
    h("p", { class: "muted", text: "Reglas de Gen 3: sin tipo Hada; Acero resiste Fantasma y Siniestro." }));
}
function calcPanel() {
  const keys = S.statNames.map(s => s[0]);
  const sel = h("select", { id: "cm" }, MONS.map(m => h("option", { value: m.id, text: `${num(m.id)} ${m.n}` })));
  const lv = h("input", { type: "number", min: 1, max: 100, value: 50, id: "cl" });
  const nat = h("select", { id: "cn" }, S.natures.map((n, i) => h("option", { value: i, text: n[1] ? `${n[0]} (+${S.statNames[keys.indexOf(n[1])][1]} −${S.statNames[keys.indexOf(n[2])][1]})` : `${n[0]} (neutra)` })));
  const ivs = [], evs = [], outs = [];
  const tb = h("tbody", {}, S.statNames.map(([, l], i) => { const iv = h("input", { type: "number", min: 0, max: 31, value: 31, "aria-label": `IV de ${l}` }), ev = h("input", { type: "number", min: 0, max: 255, value: 0, "aria-label": `EV de ${l}` }), o = h("td", { class: "res" }), b = h("td", { class: "n" });
    ivs.push(iv); evs.push(ev); outs.push([b, o]); return h("tr", {}, h("td", { text: l }), b, h("td", {}, iv), h("td", {}, ev), o); }));
  const note = h("p", { class: "muted" });
  const calc = () => { const m = BYID[sel.value], L = +lv.value || 1, n = S.natures[nat.value]; let tot = 0;
    keys.forEach((k, i) => { const B = m.s[i], IV = Math.min(31, Math.max(0, +ivs[i].value || 0)), EV = Math.min(255, Math.max(0, +evs[i].value || 0)); tot += EV;
      const core = Math.floor((2 * B + IV + Math.floor(EV / 4)) * L / 100); let v = i === 0 ? core + L + 10 : core + 5;
      let cls = ""; if (i > 0 && n[1]) { if (n[1] === k) { v = Math.floor(v * 1.1); cls = "up"; } else if (n[2] === k) { v = Math.floor(v * .9); cls = "down"; } }
      outs[i][0].textContent = B; outs[i][1].textContent = v; outs[i][1].className = "res " + cls; });
    note.textContent = `EV totales: ${tot}${tot > 510 ? " (el máximo del juego es 510)" : ""}.`; };
  [sel, lv, nat, ...ivs, ...evs].forEach(e => e.addEventListener("input", calc));
  const el = panel("Calculadora de estadísticas",
    h("div", { class: "calc" }, h("label", { class: "field", for: "cm" }, "Pokémon", sel), h("div", { class: "grid2" }, h("label", { class: "field", for: "cl" }, "Nivel", lv), h("label", { class: "field", for: "cn" }, "Naturaleza", nat)),
      h("div", { style: "overflow:auto" }, h("table", { class: "tbl" }, h("thead", {}, h("tr", {}, h("th", { text: "Stat" }), h("th", { text: "Base" }), h("th", { text: "IV" }), h("th", { text: "EV" }), h("th", { text: "Resultado" }))), tb)), note));
  calc(); return el;
}
function versionPanel() {
  const fr = MONS.filter(m => m.ex === "fr"), lg = MONS.filter(m => m.ex === "lg");
  const list = a => h("div", { class: "team" }, a.map(m => h("button", { class: "mem", onclick: () => openMon(m.id, "donde"), "aria-label": m.n }, sprite(m.id), h("span", { text: m.n }))));
  return panel("Exclusivos de cada versión", h("p", { text: "Según los datos de captura salvaje. Los que no son de tu versión se consiguen por intercambio." }), h("h3", { text: "Solo Rojo Fuego" }), list(fr), h("h3", { text: "Solo Verde Hoja" }), list(lg));
}
function tmPanel() {
  const all = Object.values(D.moves).filter(m => m.tm).sort((a, b) => a.tm.localeCompare(b.tm));
  return panel("Lista de MT y MO", h("div", { style: "overflow:auto" }, h("table", { class: "tbl" }, h("thead", {}, h("tr", {}, h("th", { text: "MT/MO" }), h("th", { text: "Movimiento" }), h("th", { text: "Tipo" }), h("th", { text: "Pot." }))),
    h("tbody", {}, all.map(m => h("tr", {}, h("td", { class: "n", text: m.tm }), h("td", { text: m.n }), h("td", {}, typeChip(m.t, true)), h("td", { class: "n", text: m.p ?? "—" })))))));
}
function notesPanel() {
  const ta = h("textarea", { "aria-label": "Notas", placeholder: "Escribe aquí: qué Pokémon quieres capturar, dónde te quedaste, contraseñas de intercambio…", oninput: e => { st.notes = e.target.value; save(); } }); ta.value = st.notes;
  return panel("Notas", ta);
}
function settingsPanel() {
  const radio = (k, v, l) => h("label", { class: "chk" }, h("input", { type: "radio", name: k, checked: st[k] === v, onchange: () => { st[k] = v; save(); applyTheme(); toast("Guardado"); } }), l);
  const file = h("input", { type: "file", accept: "application/json", class: "sr", id: "imp", onchange: async e => { try { const j = JSON.parse(await e.target.files[0].text()); st = { ...def(), ...j }; save(); applyTheme(); route(); toast("Partida importada"); } catch { toast("Ese archivo no es una copia válida"); } } });
  return panel("Ajustes y copia de seguridad", h("div", {}, h("strong", { text: "Mi versión del juego" }), radio("ver", "fr", "Rojo Fuego"), radio("ver", "lg", "Verde Hoja")),
    h("div", {}, h("strong", { text: "Tema" }), radio("theme", "auto", "Automático"), radio("theme", "light", "Claro"), radio("theme", "dark", "Oscuro")),
    h("div", { class: "row" }, h("button", { class: "btn", onclick: () => { const a = h("a", { href: URL.createObjectURL(new Blob([JSON.stringify(st)], { type: "application/json" })), download: "kanto-companion-partida.json" }); a.click(); toast("Copia descargada"); }, text: "Descargar copia" }),
      h("label", { class: "btn", for: "imp", text: "Importar copia" }), file,
      h("button", { class: "btn ghost", onclick: () => { if (confirm("¿Borrar todo tu progreso en este dispositivo? No se puede deshacer.")) { st = def(); save(); applyTheme(); route(); toast("Progreso borrado"); } }, text: "Borrar progreso" })));
}
function viewMas() {
  return h("div", { class: "stack" }, h("h1", { text: "Herramientas" }), matrixPanel(), calcPanel(), versionPanel(), tmPanel(), notesPanel(), settingsPanel(),
    h("p", { class: "muted", text: "Proyecto de fans, sin relación con Nintendo, Game Freak ni The Pokémon Company. Datos de PokeAPI. Los equipos de los líderes están escritos de memoria: contrasta los niveles en el juego." }));
}

/* ---------- arranque ---------- */
applyTheme(); route();
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
})();
