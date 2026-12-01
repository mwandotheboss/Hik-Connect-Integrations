// Generate Markdown reference docs from `pdftotext -raw` output of the HCT OpenAPI guide.
// Usage: node gen.js <raw.txt> <outDir>
const fs = require('fs');
const path = require('path');
const [, , inFile, outDir] = process.argv;
let all = fs.readFileSync(inFile, 'utf8').replace(/\u200b/g, '').replace(/[\r\f]/g, '').split('\n').map(l => l.replace(/\s+$/, ''));

const idx = (re, from = 0) => all.findIndex((l, i) => i >= from && re.test(l));
const API_START = idx(/^Chapter 5 API Reference$/, 500);
const APX_START = idx(/^Appendix A\. Appendixes$/, API_START);
const OBJ_START = idx(/^A\.3 Object Description$/, APX_START);
const ERR_START = idx(/^A\.4 Status and Error Code$/, OBJ_START);
if ([API_START, APX_START, OBJ_START, ERR_START].some(x => x < 0)) throw new Error('markers not found');

const SRC = 'Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04)';
const esc = s => String(s).replace(/\|/g, '\\|').replace(/</g, '&lt;').replace(/\s+/g, ' ').trim();
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------- JSON example extraction ----------
function grabJson(lines, startIdx) {
  let depth = 0, started = false, inStr = false, escp = false, out = '', prefix = '';
  for (let i = startIdx; i < lines.length; i++) {
    let t = lines[i];
    if (!started) {
      const s = t.trim();
      if (/^(Response Parameters|Request Parameters|Response Example|Request URL|5\.\d+|Parameter )/.test(s) && i > startIdx) return null;
      if (/^(POST|GET) \S+/.test(s) && !s.startsWith('{')) { prefix += s.replace(/\s*[{[].*$/, '') + '\n'; t = s.includes('{') ? s.slice(s.indexOf('{')) : ''; if (!t) continue; }
    }
    for (const ch of t) {
      if (!started) { if (ch === '{' || ch === '[') started = true; else continue; }
      out += ch;
      if (inStr) { if (escp) escp = false; else if (ch === '\\') escp = true; else if (ch === '"') inStr = false; continue; }
      if (ch === '"') inStr = true;
      else if (ch === '{' || ch === '[') depth++;
      else if (ch === '}' || ch === ']') { depth--; if (depth === 0) return { prefix, json: out, end: i }; }
    }
    if (started && !inStr) out += '\n';
  }
  return started ? { prefix, json: out, end: lines.length - 1 } : null;
}
function prettyJson(s) {
  const tryParse = x => JSON.stringify(JSON.parse(x), null, 2);
  try { return { text: tryParse(s), lang: 'json' }; } catch (_) {}
  try { return { text: tryParse(s.replace(/\/\/[^\n"]*$/gm, '').replace(/,\s*([}\]])/g, '$1')), lang: 'json' }; } catch (_) {}
  // fall back: verbatim (comments, missing commas, truncated strings in source)
  return { text: s.split('\n').map(l => l.trimEnd()).join('\n'), lang: 'jsonc' };
}

// ---------- table extraction ----------
const PT = new Set(['Header', 'Body', 'Path', 'Query']);
const REQ = /^(Req\.|Opt\.|Required|Optional|\/)$/;
const STOP = /^(Request URL|Request Parameters|Request Example|Response Parameters|Response Example|Example$|Note$|Note |Notes$|Caution|Response Message|A\.\d|5\.\d+)/;
function parseTables(lines) {
  // returns array of {caption, cols:[...], rows:[[...]]}
  const tables = [];
  let cur = null, caption = '', frag = [], headerMode = 0;
  const flushFrag = () => { if (frag.length && cur && cur.rows.length) cur.rows[cur.rows.length - 1][cur.cols.length - 1] += ' ' + frag.join(' '); frag = []; };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].trim();
    if (!l) continue;
    if (/^Table [A-Z0-9]+-\d+ /.test(l)) { flushFrag(); caption = l.replace(/^Table [A-Z0-9]+-\d+ /, ''); cur = null; continue; }
    if (/^Parameter( Name)?( Req\.| Data Type)/.test(l) || /^Parameter Name Req\. or$/.test(l) || /^Parameter Req\. or Opt\./.test(l) || /^Field Name /.test(l)) {
      flushFrag();
      const hasReq = /Req/.test(l);
      const hasPT = /Data Type Parameter$/.test(l);
      const cols = ['Parameter'].concat(hasReq ? ['Req.'] : [], ['Type'], hasPT ? ['In'] : [], ['Description']);
      if (cur && cur.cols.join() === cols.join() && !caption) { headerMode = 1; continue; } // page-break header repeat
      cur = { caption, cols, rows: [], hasReq, hasPT };
      tables.push(cur); caption = ''; headerMode = 1;
      continue;
    }
    if (headerMode && /^(Type|Description|Opt\.|Data Type Description|Type Description|Req\. or|Opt\. Data Type Description)$/.test(l)) continue;
    headerMode = 0;
    if (!cur) continue;
    if (STOP.test(l) || /^[{}[\]]/.test(l) || /^"/.test(l)) { flushFrag(); cur = null; continue; }
    const tok = l.split(/\s+/);
    // row without name (name was broken across lines before it)
    if (cur.hasReq && REQ.test(tok[0]) && frag.length) {
      const name = frag.join(''); frag = [];
      pushRow(name, tok); continue;
    }
    if (cur.hasReq && tok.length >= 2 && /^-*[A-Za-z_][\w.\-()]*$/.test(tok[0]) && REQ.test(tok[1])) {
      flushFrag(); pushRow(tok[0], tok.slice(1)); continue;
    }
    if (!cur.hasReq && tok.length >= 2 && /^-*[a-z_][\w.\-]*$/.test(tok[0]) && /^[A-Z][\w()]*(\[\])?$|^(String|Integer|Long|Boolean|Object|Float|Double|Number|int|string)/.test(tok[1])) {
      flushFrag();
      let k = 1, type = tok[1];
      if (tok[2] === '[]') { type += ' []'; k = 2; }
      cur.rows.push([tok[0], type, tok.slice(k + 1).join(' ')]);
      continue;
    }
    if (/^-*[A-Za-z][A-Za-z0-9]*$/.test(l) && tok.length === 1 && !/[.:]$/.test(l)) { frag.push(l); continue; }
    flushFrag();
    if (cur.rows.length) cur.rows[cur.rows.length - 1][cur.cols.length - 1] += ' ' + l;
  }
  flushFrag();
  return tables.filter(t => t.rows.length);
  function pushRow(name, rest) {
    let k = 0; const req = rest[k++];
    let type = rest[k++] || '';
    if (rest[k] === '[]') { type += ' []'; k++; }
    // types broken over lines ("AcsSnapPicInf" + "o []") are left as-is
    let pt = '';
    if (cur.hasPT && PT.has(rest[k])) pt = rest[k++];
    const desc = rest.slice(k).join(' ');
    const row = [name, req === '/' ? '—' : req, type];
    if (cur.hasPT) row.push(pt);
    row.push(desc);
    cur.rows.push(row);
  }
}
function tableMd(t) {
  let s = '';
  if (t.caption) s += `**${esc(t.caption)}**\n\n`;
  s += '| ' + t.cols.join(' | ') + ' |\n|' + t.cols.map(() => '---').join('|') + '|\n';
  for (const r of t.rows) {
    const cells = r.map((c, i) => i === 0 ? '`' + esc(c).replace(/`/g, '') + '`' : esc(c));
    s += '| ' + cells.join(' | ') + ' |\n';
  }
  return s + '\n';
}
const linkObj = s => s; // object names are left plain; see objects.md

// ---------- API endpoints ----------
const api = all.slice(API_START, APX_START);
const headRe = /^(?:5\.\d+\.\d+ )?(GET|POST|PUT|DELETE) (\/api\/hccgw\/\S+)$/;
const secRe = /^(5\.\d+) (.+)$/;
const subRe = /^(5\.\d+\.\d+) ([A-Z].*)$/;
const eps = [];
let sec = null, sub = '';
for (let i = 0; i < api.length; i++) {
  const l = api[i].trim();
  let m;
  if (!/(GET|POST) \/api/.test(l) && (m = l.match(secRe)) && !/\.\.\./.test(l) && !/^5\.\d+\.\d/.test(l)) { sec = { num: m[1], title: m[2] }; sub = ''; continue; }
  if ((m = l.match(subRe)) && !/(GET|POST) \/api/.test(l)) { sub = m[2]; continue; }
  if ((m = l.match(/^5\.\d+\.\d+ ([A-Z][^/]*?) (GET|POST) (\/api\/hccgw\/\S+)$/))) { sub = m[1]; }
  const h = l.match(headRe) || l.match(/(?:^|\s)(GET|POST) (\/api\/hccgw\/\S+)$/);
  if (!h || h[2].endsWith('/') || /^Note\b/.test(l)) continue;
  // must be followed by a Request URL line within 20 lines
  let ok = false;
  for (let j = i + 1; j < Math.min(api.length, i + 20); j++) {
    if (/^Request URL/.test(api[j])) { ok = true; break; }
    if (/(GET|POST) \/api\/hccgw\/\S+$/.test(api[j]) && headRe.test(api[j].trim())) break;
  }
  if (!ok || !/^(5\.\d+\.\d+ .*)?(GET|POST) \/api|^[A-Z][A-Za-z/ ]+ (GET|POST) \/api/.test(l)) continue;
  eps.push({ method: h[1], path: h[2], sec, sub, start: i });
}
for (let k = 0; k < eps.length; k++) {
  const e = eps[k];
  const end = k + 1 < eps.length ? eps[k + 1].start : api.length;
  let body = api.slice(e.start + 1, end);
  // cut trailing section headers belonging to the next section
  const cut = body.findIndex((l, i) => i > 3 && /^5\.\d+(\.\d+)? [A-Z]/.test(l.trim()) && !/(GET|POST) \//.test(l));
  if (cut > 0) body = body.slice(0, cut);
  e.body = body;
  const ru = body.findIndex(l => /^Request URL/.test(l));
  e.description = body.slice(0, ru).join(' ').replace(/\s*●\s*/g, '\n- ').replace(/\bNotes?\b\s*(?=\n- )/g, '').trim();
  e.url = (body.slice(ru, ru + 4).join(' ').match(/\{areaDomain\}\S+/) || [''])[0];
  const rp = body.findIndex(l => /^Request Parameters/.test(l));
  const rex = body.findIndex(l => /^Request Example/.test(l));
  const rsp = body.findIndex(l => /^Response Parameters/.test(l));
  const rsx = body.findIndex(l => /^Response Example/.test(l));
  const reqEnd = [rex, rsp].filter(x => x > rp).sort((a, b) => a - b)[0] || body.length;
  e.reqTables = rp >= 0 ? parseTables(body.slice(rp + 1, reqEnd)) : [];
  e.respTables = rsp >= 0 ? parseTables(body.slice(rsp + 1, rsx > rsp ? rsx : body.length)) : [];
  if (rex >= 0) { const g = grabJson(body, rex + 1); if (g) e.reqExample = { prefix: g.prefix, ...prettyJson(g.json) }; }
  if (rsx >= 0) { const g = grabJson(body, rsx + 1); if (g) e.respExample = prettyJson(g.json); }
  // notes placed after examples / between
  e.notes = [];
  body.forEach((l, i) => {
    if (/^Note\b/.test(l.trim()) && i > ru) {
      let txt = l.trim().replace(/^Note\s*/, '');
      for (let j = i + 1; j < Math.min(body.length, i + 12); j++) {
        const t = body[j].trim();
        if (!t || STOP.test(t) || /^Parameter /.test(t) || /^Table /.test(t) || /^[{"]/.test(t)) break;
        txt += ' ' + t;
      }
      e.notes.push(txt.replace(/\s*●\s*/g, '\n- ').trim());
    }
  });
}

// group by section
const groups = new Map();
for (const e of eps) {
  const key = e.sec.num;
  if (!groups.has(key)) groups.set(key, { sec: e.sec, eps: [] });
  groups.get(key).eps.push(e);
}
const fileFor = s => `${s.num.replace('5.', '').padStart(2, '0')}-${slug(s.title.replace(/[- ]?(Related|Services)$/i, '').replace(/ Services$/i, ''))}.md`;
const apiDir = path.join(outDir, 'api');
fs.mkdirSync(apiDir, { recursive: true });
const anchor = e => slug(`${e.method} ${e.path}`);
const index = [];
for (const [, g] of groups) {
  const f = fileFor(g.sec);
  let md = `<!-- Generated from the ${SRC}, section ${g.sec.num}. Regenerate with tools/pdf-to-docs rather than editing by hand. -->\n\n`;
  md += `# ${g.sec.title}\n\n`;
  md += `> Source: ${SRC}, section ${g.sec.num}. All requests go to \`{areaDomain}\` (returned by [Get Token](${fileFor(eps[0].sec)}#${anchor(eps[0])})) with the header \`Token: <accessToken>\` and \`Content-Type: application/json\`. See [Authentication](../../guides/authentication.md).\n\n`;
  md += `## Endpoints\n\n| Method | Path | Summary |\n|---|---|---|\n`;
  for (const e of g.eps) md += `| ${e.method} | [\`${e.path}\`](#${anchor(e)}) | ${esc(e.description.split('\n')[0].split(/(?<=\.)\s/)[0])} |\n`;
  md += '\n';
  let lastSub = '';
  for (const e of g.eps) {
    if (e.sub && e.sub !== lastSub && !/^(GET|POST)/.test(e.sub)) { md += `---\n\n## ${e.sub}\n\n`; lastSub = e.sub; }
    md += `<a id="${anchor(e)}"></a>\n\n### ${e.method} ${e.path}\n\n`;
    md += e.description.replace(/^- /gm, '- ') + '\n\n';
    md += `**Request URL:** \`${e.url || '{areaDomain}' + e.path}\`\n\n`;
    if (e.reqTables.length) { md += `#### Request parameters\n\n`; e.reqTables.forEach(t => md += tableMd(t)); }
    if (e.reqExample) md += `#### Request example\n\n${e.reqExample.prefix ? '```http\n' + e.reqExample.prefix.trim() + '\n```\n\n' : ''}\`\`\`${e.reqExample.lang}\n${e.reqExample.text}\n\`\`\`\n\n`;
    if (e.respTables.length) { md += `#### Response parameters\n\n`; e.respTables.forEach(t => md += tableMd(t)); }
    if (e.respExample) md += `#### Response example\n\n\`\`\`${e.respExample.lang}\n${e.respExample.text}\n\`\`\`\n\n`;
    const extra = e.notes.filter(n => n && !e.description.includes(n.slice(0, 40)));
    if (extra.length) md += `#### Notes\n\n` + extra.map(n => n.startsWith('\n- ') || n.startsWith('- ') ? n.trim() : `- ${n}`).join('\n') + '\n\n';
    index.push({ method: e.method, path: e.path, file: f, anchor: anchor(e), summary: e.description.split('\n')[0].split(/(?<=\.)\s/)[0], section: g.sec.title });
  }
  fs.writeFileSync(path.join(apiDir, f), md.replace(/\n{3,}/g, '\n\n'));
}
// endpoint index
let idxMd = `<!-- Generated from the ${SRC}. -->\n\n# API endpoint index\n\nAll ${index.length} endpoints in the OpenAPI, grouped by module. Every path is relative to the \`areaDomain\` returned by the token API.\n\n`;
let cs = '';
for (const r of index) {
  if (r.section !== cs) { idxMd += `\n## ${r.section}\n\n| Method | Path | Summary |\n|---|---|---|\n`; cs = r.section; }
  idxMd += `| ${r.method} | [\`${r.path}\`](${r.file}#${r.anchor}) | ${esc(r.summary)} |\n`;
}
fs.writeFileSync(path.join(apiDir, 'README.md'), idxMd);
fs.writeFileSync(path.join(apiDir, 'endpoints.json'), JSON.stringify(index, null, 2) + '\n');

// ---------- Objects (A.3) ----------
const objLines = all.slice(OBJ_START + 1, ERR_START);
const objs = [];
for (let i = 0; i < objLines.length; i++) {
  const m = objLines[i].trim().match(/^A\.3\.(\d+) (.+)$/);
  if (m) objs.push({ n: +m[1], name: m[2].trim(), start: i });
}
let oMd = `<!-- Generated from the ${SRC}, appendix A.3. -->\n\n# Object reference\n\nData structures referenced by the API request and response tables. Names with a suffix such as \`(1)\` / \`(2)\` are distinct objects that share a name in the source guide.\n\n`;
oMd += objs.map(o => `[${o.name}](#${slug(o.name)}-a3${o.n})`).join(' · ') + '\n\n';
for (let k = 0; k < objs.length; k++) {
  const o = objs[k];
  const body = objLines.slice(o.start + 1, k + 1 < objs.length ? objs[k + 1].start : objLines.length);
  const firstParam = body.findIndex(l => /^Parameter|^Field/.test(l.trim()));
  const intro = body.slice(0, firstParam < 0 ? body.length : firstParam).join(' ').trim();
  oMd += `## ${o.name} <a id="${slug(o.name)}-a3${o.n}"></a>\n\n`;
  if (intro) oMd += intro + '\n\n';
  const tabs = parseTables(body);
  if (tabs.length) tabs.forEach(t => oMd += tableMd(t)); else if (firstParam >= 0) oMd += '```text\n' + body.slice(firstParam).join('\n') + '\n```\n\n';
}
fs.writeFileSync(path.join(outDir, 'objects.md'), oMd.replace(/\n{3,}/g, '\n\n'));

// ---------- Error codes (A.4) ----------
const errLines = all.slice(ERR_START + 1);
let eMd = `<!-- Generated from the ${SRC}, appendix A.4. -->\n\n# Status and error codes\n\nEvery response carries \`errorCode\`: \`"0"\` means success; anything else is a failure, usually with a \`message\` such as \`"SECRET_KEY_NOT_EQUALS{OPEN300002}"\`. The prefix tells you which layer rejected the call.\n\n`;
let group = '', rows = [], cur = null;
const splitDS = t => { const m = t.match(/^(.*?[.)])\s+([A-Z].*)$/); return m ? { d: m[1], s: m[2] } : { d: t, s: '' }; };
const flushGroup = () => { if (!rows.length) return; rows.forEach(r => Object.assign(r, splitDS(r.text))); eMd += `## ${group}\n\n| Code | Meaning | What to do |\n|---|---|---|\n` + rows.map(r => `| \`${r.code}\` | ${esc(r.d)} | ${esc(r.s)} |`).join('\n') + '\n\n'; rows = []; };
for (const raw of errLines) {
  const l = raw.trim();
  if (!l || /^Error Code /.test(l) || /^Error Description/.test(l)) continue;
  const g = l.match(/^([A-Za-z][A-Za-z ]*Errors)\b/);
  if (g) { flushGroup(); group = g[1]; cur = null; continue; }
  const m = l.match(/^(THD_ISAPI_0x[0-9A-Fa-f]+|[A-Z]{2,8}\d{5,7})\s*(.*)$/);
  if (m) {
    if (m[1].startsWith('THD_ISAPI') && group !== 'Device (ISAPI) Errors') { flushGroup(); group = 'Device (ISAPI) Errors'; }
    cur = { code: m[1], text: m[2] }; rows.push(cur); continue;
  }
  if (cur) cur.text += ' ' + l;
}
flushGroup();
fs.writeFileSync(path.join(outDir, 'error-codes.md'), eMd);

console.log(JSON.stringify({ endpoints: eps.length, sections: groups.size, objects: objs.length }));
const noParams = eps.filter(e => !e.reqTables.length).map(e => e.path);
console.log('no request tables:', noParams.length, noParams.join(' '));
const noResp = eps.filter(e => !e.respTables.length).map(e => e.path);
console.log('no response tables:', noResp.length, noResp.join(' '));
console.log('jsonc examples:', eps.filter(e => (e.reqExample && e.reqExample.lang === 'jsonc') || (e.respExample && e.respExample.lang === 'jsonc')).length);
