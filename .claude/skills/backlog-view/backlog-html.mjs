// Backlog du projet = issues GitHub (skill backlog). Sections par label : lot, bug, relecture, autres.
// node backlog-html.mjs            → écrit backlog.html (onglets Backlog / Historique, recharge toutes les 5 s)
// node backlog-html.mjs --md [s]   → affiche les issues ouvertes en tables markdown (s : une section)
// node backlog-html.mjs --watch N  → régénère backlog.html toutes les N secondes
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { basename } from "node:path";

const SECTIONS = ["lot", "bug", "relecture", "autres"];
const section = (i) => SECTIONS.find((s) => i.labels.includes(s)) ?? "autres";
const day = (d) => d?.slice(0, 10) ?? "";

const fetchIssues = () =>
  execFileSync(
    "gh",
    ["api", "--paginate", "repos/{owner}/{repo}/issues?state=all&per_page=100", "--jq",
      ".[] | select(.pull_request|not) | {number,title,body,state,state_reason,created_at,closed_at,html_url,labels:[.labels[].name]}"],
    { encoding: "utf8" },
  )
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l))
    .sort((a, b) => a.number - b.number);

const groups = (issues) => SECTIONS.map((s) => [s, issues.filter((i) => i.state === "open" && section(i) === s)]);

function markdown(only) {
  if (only && !SECTIONS.includes(only)) {
    console.error(`Section inconnue « ${only} ». Valides : ${SECTIONS.join(", ")}.`);
    process.exit(2);
  }
  const shown = groups(fetchIssues()).filter(([s]) => !only || s === only);
  for (const [s, list] of shown) {
    console.log(`### ${s} (${list.length})\n`);
    if (!list.length) { console.log("_aucune issue ouverte_\n"); continue; }
    console.log("| # | Créée | Titre |\n|---|---|---|");
    for (const i of list) console.log(`| [#${i.number}](${i.html_url}) | ${day(i.created_at)} | ${i.title.replace(/\|/g, "\\|")} |`);
    console.log("");
  }
  console.log(`Total : ${shown.reduce((n, [, l]) => n + l.length, 0)} issue(s) ouverte(s).`);
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const num = (i) => `<a href="${esc(i.html_url)}">#${i.number}</a>`;

// Corps d'issue → HTML : titres, listes, cases à cocher, gras, code, liens et #N. Le reste en paragraphes.
const inline = (s, base) =>
  esc(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
    .replace(/https?:\/\/[^\s<)]+/g, (u) => `<a href="${u}">${u}</a>`)
    .replace(/(^|[\s(])#(\d+)\b/g, (_, p, n) => `${p}<a href="${base}${n}">#${n}</a>`);
function body(i) {
  const base = i.html_url.replace(/\d+$/, "");
  const out = [];
  let list = false;
  for (const line of (i.body ?? "").split(/\r?\n/)) {
    const li = line.match(/^\s*[-*] (\[([ xX])\] )?(.*)$/);
    if (li !== null !== list) { out.push(li ? "<ul>" : "</ul>"); list = !list; }
    const h = line.match(/^#{1,6} (.*)$/);
    if (li) out.push(`<li${li[1] ? ` class=${li[2] === " " ? "todo" : "done"}` : ""}>${inline(li[3], base)}</li>`);
    else if (h) out.push(`<h4>${inline(h[1], base)}</h4>`);
    else if (line.trim()) out.push(`<p>${inline(line, base)}</p>`);
  }
  if (list) out.push("</ul>");
  return out.join("") || "<p class=empty>aucune description</p>";
}
// Titre cliquable qui déplie le contenu de l'issue ; pour un lot, l'avancement des critères.
function title(i) {
  const done = (i.body?.match(/^\s*[-*] \[[xX]\]/gm) ?? []).length;
  const all = done + (i.body?.match(/^\s*[-*] \[ \]/gm) ?? []).length;
  return `<details id=d${i.number}><summary>${esc(i.title)}${all ? ` <small>${done}/${all}</small>` : ""}</summary><div class=body>${body(i)}</div></details>`;
}
const table = (head, rows) =>
  `<table><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table>`;

function html() {
  const issues = fetchIssues();
  const name = `${esc(basename(process.cwd()))} - backlog`;
  const backlog = groups(issues)
    .map(([s, list]) => `<h2>${s} <small>${list.length}</small></h2>${list.length
      ? table(["#", "créée", "titre"], list.map((i) => [num(i), day(i.created_at), title(i)]))
      : `<p class=empty>aucune issue ouverte</p>`}`)
    .join("");
  const closed = issues.filter((i) => i.state === "closed").sort((a, b) => b.closed_at.localeCompare(a.closed_at));
  const history = table(
    ["#", "créée", "fermée", "section", "statut", "titre"],
    closed.map((i) => [num(i), day(i.created_at), day(i.closed_at), section(i), i.state_reason === "not_planned" ? "annulé" : "validé", title(i)]),
  );
  writeFileSync(
    "backlog.html",
    `<!doctype html><html lang=fr><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<meta http-equiv=refresh content=5>
<title>${name}</title>
<style>
:root{--bg:#fff;--fg:#1a1a1a;font:15px/1.5 system-ui,sans-serif}
@media(prefers-color-scheme:dark){:root{--bg:#161616;--fg:#eee}}
body{background:var(--bg);color:var(--fg);max-width:1100px;margin:2rem auto;padding:0 1rem}
input{display:none}
label{display:inline-block;padding:.4rem 1rem;border-bottom:2px solid transparent;cursor:pointer}
#tb:checked~nav [for=tb],#th:checked~nav [for=th]{border-color:currentColor;font-weight:600}
.pane{display:none}
#tb:checked~#b,#th:checked~#h{display:block}
h1{font-size:1.4rem;margin:0 0 1rem}
h2 small{opacity:.5;font-weight:400}
table{width:100%;border-collapse:collapse;margin-bottom:1.5rem}
th,td{text-align:left;padding:.35rem .6rem;border-bottom:1px solid #8886;vertical-align:top}
th{opacity:.6;font-weight:500}td:nth-child(-n+3){white-space:nowrap}
a{color:inherit}.empty{opacity:.5}
summary{cursor:pointer}summary small{opacity:.5}
.body{margin:.5rem 0 .25rem;padding-left:.75rem;border-left:2px solid #8886}
.body h4{margin:.75rem 0 .25rem;font-size:.95rem}.body p{margin:.25rem 0}.body ul{margin:.25rem 0;padding-left:1.25rem}
.body li.todo,.body li.done{list-style:none;margin-left:-1.25rem}
.body li.todo::before{content:"☐ "}.body li.done::before{content:"☑ "}
code{font-size:.9em;padding:0 .2em;border-radius:3px;background:#8882}
</style>
<body>
<h1>${name}</h1>
<input type=radio name=t id=tb checked><input type=radio name=t id=th>
<nav><label for=tb>Backlog</label><label for=th>Historique</label></nav>
<div class=pane id=b>${backlog}</div><div class=pane id=h>${history}</div>
<script>
// Garde l'onglet, les détails ouverts et le défilement d'un rechargement à l'autre.
const s=sessionStorage,r=document.getElementById(s.tab||"tb");r&&(r.checked=true);
document.querySelectorAll("input").forEach(i=>i.onchange=()=>s.tab=i.id);
const open=new Set(JSON.parse(s.open||"[]"));
document.querySelectorAll("details").forEach(d=>{d.open=open.has(d.id);d.ontoggle=()=>{d.open?open.add(d.id):open.delete(d.id);s.open=JSON.stringify([...open])}});
scrollTo(0,+s.y||0);addEventListener("scroll",()=>s.y=scrollY);
</script>`,
  );
}

const [mode, arg] = process.argv.slice(2);
if (mode === "--md") markdown(arg);
else if (mode === "--watch") {
  const run = () => { try { html(); } catch (e) { console.error(e.message); } }; // gh en échec : on garde la dernière page
  run();
  setInterval(run, Math.max(10, Number(arg) || 30) * 1000);
} else { html(); console.log("backlog.html written"); }
