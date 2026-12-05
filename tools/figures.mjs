// The README figures for the title list, and the checks a change to it must pass.
// Runs the page's own graph code from site/org-2d.html, so the counts are what the pages draw.
// node tools/figures.mjs      (exits 1 if two titles would share a link)
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../site/org-2d.html", import.meta.url), "utf8");
const end = "link(anyone(), anyone(), true);";
const code = page.slice(page.indexOf("/* The organisation."), page.indexOf(end) + end.length)
  .replace("\n(() => {", "\nreturn (() => {") + "\nreturn { nodes, links, DOTTED_PAIRS, DOTTED_HUBS, RANDOM_DOTTED }; })();";
const { nodes, links, DOTTED_PAIRS, DOTTED_HUBS, RANDOM_DOTTED } = new Function(code)(); // throws on a duplicate title or an unknown pair

const kids = new Map(), held = new Map();
nodes.forEach(n => { if (n.boss) kids.set(n.boss, (kids.get(n.boss) || 0) + 1); held.set(n.name, (held.get(n.name) || 0) + 1); });
const depth = n => (n.boss ? depth(n.boss) + 1 : 0);
const under = n => nodes.filter(m => { for (let b = m.boss; b; b = b.boss) if (b === n) return true; return false; }).length;
const dotted = links.filter(l => l.dotted).length;
const defined = DOTTED_PAIRS.length + Object.values(DOTTED_HUBS).reduce((a, b) => a + b, 0) + RANDOM_DOTTED;

console.log(`Titler                                   ${nodes.length}
Ulike titler                             ${held.size}
Ledere, altså titler med noen under seg  ${kids.size}
Titler uten noen under seg               ${nodes.length - kids.size}
Nivåer fra Eier og ned                   ${Math.max(...nodes.map(depth)) + 1}
Rapporteringslinjer                      ${links.length - dotted}
Stiplede forbindelser på tvers           ${dotted} tegnes, ${defined} er definert
Titler med forbehold i parentes          ${nodes.filter(n => /\([^)]+\)\s*$/.test(n.name)).length}
Par valgt for hånd                       ${DOTTED_PAIRS.length}
Titler som flere har                     ${[...held.values()].filter(c => c > 1).length}`);

const ceo = nodes.find(n => n.name === "Administrerende direktør (CEO)");
console.log("\nLeder | titler under | direkte under");
nodes.filter(n => n.boss === ceo && kids.has(n)).map(n => [n.name, under(n), kids.get(n)])
  .sort((a, b) => b[1] - a[1]).forEach(r => console.log(r.join(" | ")));

// Each title gets its own link, as in src/org-app.js: a title several hold gets its boss after a slash.
const plain = s => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
const slug = s => plain(s).replace(/ø/g, "o").replace(/æ/g, "ae").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const byLink = new Map();
nodes.forEach(n => {
  const l = slug(n.name) + (held.get(n.name) > 1 && n.boss ? "/" + slug(n.boss.name) : "");
  (byLink.get(l) || byLink.set(l, new Set()).get(l)).add(n.name);
});
const clash = [...byLink].filter(([l, names]) => !l || names.size > 1);
if (clash.length) { console.error("\nTitles that would share a link:\n" + clash.map(([l, s]) => `${l || "(empty)"} <= ${[...s].join(" ; ")}`).join("\n")); process.exit(1); }
