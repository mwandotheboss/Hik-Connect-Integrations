// Generate docs/reference/data-dictionary.md from `pdftotext -raw` output (appendix A.1 + A.2).
// Usage: node dict.js <raw.txt> <out.md>
const fs = require('fs');
const [, , inFile, outFile] = process.argv;
const all = fs.readFileSync(inFile, 'utf8').replace(/[\r\f​]/g, '').split('\n').map(l => l.trim());
const start = all.findIndex((l, i) => i > 1000 && l === 'A.1 Data Dictionary');
const end = all.findIndex((l, i) => i > start && l === 'A.2 Time/Date Format');
const lines = all.slice(start + 1, end);
const esc = s => s.replace(/\|/g, '\\|');
const SRC = 'Hik-Connect for Teams OpenAPI Developer Guide V2.15.500 (2026-09-04)';

const intro = {
  'Alarm Type': 'Event codes carried in `eventSource.eventType` of alarm messages (`/api/hccgw/alarm/v1/mq/messages`, alarm webhooks) and used when subscribing with `eventType` or creating alarm rules.',
  'Message Type': 'Values for `msgType` when subscribing via `POST /api/hccgw/rawmsg/v1/mq/subscribe`. Authentication events arrive with `basicInfo.eventType` equal to the number without the `Msg` prefix (e.g. `Msg110013` → `110013`).',
  'Capability Set': 'Values that may appear in a camera\'s `abilitySet`.',
};
let md = `<!-- Generated from the ${SRC}, appendix A.1-A.2. -->\n\n# Data dictionary\n\nEnumerations and formats used across the API. Country/region codes and vehicle brands are included at the end for completeness.\n\n`;
let sec = null, rows = [], group = '', hdr = ['Value', 'Description'];
const flush = () => {
  if (!rows.length) return;
  md += (group ? `### ${group}\n\n` : '') + `| ${hdr[0]} | ${hdr[1]} |\n|---|---|\n` + rows.map(r => `| \`${r[0]}\` | ${esc(r[1])} |`).join('\n') + '\n\n';
  rows = [];
};
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  if (!l) continue;
  let m;
  if ((m = l.match(/^A\.(1|2)\.(\d+) (.+)$/))) {
    flush(); group = ''; sec = m[3];
    md += `## ${sec}\n\n` + (intro[sec] ? intro[sec] + '\n\n' : '');
    continue;
  }
  if (l === 'A.2 Time/Date Format') { flush(); group = ''; md += `# Time and date formats\n\n`; continue; }
  if (l === 'Main Brand Value Main Brand') { hdr = ['Brand value', 'Brand']; continue; }
  if (/^(Event Code|Enumeration( Value)?|Value|Format|Code|Country\/Region|Brand)( |$).*Description$|^(Event Code|Enumeration|Value|Format) Description$/.test(l)) {
    hdr = [l.replace(/ Description$/, ''), 'Description']; continue;
  }
  if (sec === 'ISO 8601 Time Format Instruction') { md += l + ' '; if (i + 1 < lines.length && /^A\.2\.2/.test(lines[i + 1])) md += '\n\n'; continue; }
  // row: code then description
  if ((m = l.match(/^((?:Msg ?)?[0-9]{2,7}|[a-z][A-Za-z]+|[A-Z]{2})\s+(.+)$/)) && !/^[A-Z][a-z]+ [a-z]/.test(l)) {
    rows.push([m[1].replace(/^Msg /, 'Msg'), m[2]]);
    continue;
  }
  // group header (e.g. "Video Security") vs continuation
  if (/^[A-Z][A-Za-z\-() ]+$/.test(l) && l.length < 40 && !(rows.length && /\b(or|and|Abnormal|Not|of)$/.test(rows[rows.length - 1][1])) && !/^(Modes|Inactive\)|Features|Skin|Wearing)/.test(l)) {
    flush(); group = l; continue;
  }
  if (rows.length) rows[rows.length - 1][1] += ' ' + l;
}
flush();
fs.writeFileSync(outFile, md.replace(/\n{3,}/g, '\n\n'));
console.log('ok', md.length);
