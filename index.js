#!/usr/bin/env node
// npx vaibhav11123 - Vaibhav Singh's terminal card.
// Zero dependencies. Node >= 14. Makes no network requests and writes nothing
// unless you pick "save contact" (writes one .vcf file in the current folder).

'use strict';
const { spawn } = require('child_process');
const fs = require('fs');
const http = require('http');
const path = require('path');

process.stdout.on('error', (e) => { if (e.code === 'EPIPE') process.exit(0); });
const args = process.argv.slice(2);
const has = (f) => args.includes(f);

// Hidden mode: the bundled test MCP server used by the demo. Never touches the network.
if (has('--mock-server')) return mockServer(args[args.indexOf('--mock-server') + 1]);

const isTTY = !!process.stdout.isTTY && !!process.stdin.isTTY;
const noColor = !!process.env.NO_COLOR || has('--no-color') || !process.stdout.isTTY;
const fast = has('--fast') || !process.stdout.isTTY || !!process.env.CI;

const c = (code) => (s) => (noColor ? String(s) : `\x1b[${code}m${s}\x1b[0m`);
const amber = c('38;2;255;180;84');
const cyan = c('38;2;126;232;250');
const green = c('38;2;152;251;152');
const red = c('38;2;255;120;120');
const dim = c('2');
const bold = c('1');
const sleep = (ms) => new Promise((r) => setTimeout(r, fast ? 0 : ms));
const out = (s = '') => process.stdout.write(s + '\n');

const P = {
  name: 'Vaibhav Singh',
  mail: 'vaibhavsinghiitd28@gmail.com',
  github: 'https://github.com/vaibhav11123',
  site: 'https://vaibhav11123.github.io/',
  linkedin: 'https://www.linkedin.com/in/vaibhav-singh-vs23/',
  resumePdf: 'https://vaibhav11123.github.io/assets/resume.pdf',
};

const PROJECTS = [
  {
    key: 'watchdog',
    name: 'MCP Watchdog',
    line: 'Probes every MCP server in your editor and tells you why one broke.',
    proof: '100+ active developers; 4,558 downloads on Open VSX (Nov 2026); 182 unit tests',
    run: 'https://open-vsx.org/extension/mcp-watchdog/mcp-watchdog   (VS Code / Cursor)',
    link: 'https://github.com/vaibhav11123/mcp-watchdog',
  },
  {
    key: 'agentcogs',
    name: 'AgentCOGS',
    line: 'Per-customer cost and margin tracking for multi-tenant AI products.',
    proof: '3,000+ PyPI downloads (public counters include CI); 0 ledger discrepancy over 180,000 benchmarked requests',
    run: 'pip install agentcogs',
    link: 'https://github.com/vaibhav11123/agentcogs',
  },
  {
    key: 'moe',
    name: 'Fused MoE kernel (JAX / Pallas, TPU v5e)',
    line: 'Fusing the expert projections keeps the intermediate on-chip.',
    proof: '1.21x on the projection step, 1.09x full forward; 8,192 tokens, 256 experts, bf16, median of 50 runs',
    run: 'python -m moe_pallas.benchmark --kernel both --bt 32 --reuse 1 --figure',
    link: 'https://github.com/vaibhav11123/jax-transformer-vlad',
  },
  {
    key: 'studio',
    name: 'Academic Studio',
    line: 'Open-source tool for cold-emailing professors. Every claim cites real work; nothing sends without approval.',
    proof: 'On the official MCP Registry as io.github.vaibhav11123/academic-studio',
    run: 'pip install academic-studio',
    link: 'https://github.com/vaibhav11123/academic-studio',
  },
];

function wrap(text, width, indent) {
  const first = indent;
  indent = indent.replace(/\S/g, ' ');
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > width) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  return lines.map((l, i) => (i === 0 ? first : indent) + l).join('\n');
}

async function type(text, ms) {
  if (fast) return process.stdout.write(text);
  for (const ch of text) { process.stdout.write(ch); await sleep(ms || 18); }
}

async function intro() {
  out();
  process.stdout.write(cyan('  ~ $ '));
  await type(bold('npx vaibhav11123'), 35);
  out();
  await sleep(250);
  out();
  out('  ' + bold(amber(P.name)));
  await sleep(150);
  out('  ' + "IIT Delhi '27, Production & Industrial Engineering");
  await sleep(120);
  out('  ' + 'I build ML systems and developer tools, and put them in front of real users.');
  await sleep(120);
  out('  ' + dim("Anthropic's first Claude Student Ambassador in Asia. Founder, IIT Delhi Claude Builder Club."));
  out('  ' + green('Open to 2027 new-grad engineering roles.'));
  out();
}

function menuText() {
  return [
    ['1', 'demo', 'Watch MCP Watchdog catch a broken server (20 seconds, runs locally)'],
    ['2', 'projects', 'Four projects, each with a number and an install command'],
    ['3', 'resume', 'One-page text resume and PDF link'],
    ['4', 'hire', 'Email, GitHub, LinkedIn, site'],
    ['5', 'save', 'Save my contact (.vcf) to this folder'],
    ['6', 'world', 'Ride a painted dreamworld in your browser (local, no network)'],
    ['q', 'quit', ''],
  ];
}

function printMenu() {
  out('  ' + dim('Pick one:'));
  for (const [k, n, d] of menuText()) out('  ' + amber(k) + '  ' + bold(n.padEnd(10)) + dim(d));
  out();
}

function showProjects() {
  out();
  PROJECTS.forEach((p, i) => {
    out('  ' + amber(String(i + 1)) + '  ' + bold(p.name));
    out(wrap(p.line, 74, '     '));
    out('     ' + green('proof  ') + p.proof);
    out('     ' + cyan('run    ') + p.run);
    out('     ' + dim(p.link));
    out();
  });
  out('  ' + dim('More: ' + P.site));
  out();
}

function showResume() {
  out();
  out('  ' + bold(amber(P.name)) + dim('   New Delhi, India   ' + P.mail));
  out('  ' + "B.Tech, Production & Industrial Engineering, IIT Delhi, expected May 2027");
  out();
  out('  ' + bold('Projects'));
  for (const p of PROJECTS) out(wrap(p.name + ': ' + p.proof + '.', 76, '   - '));
  out();
  out('  ' + bold('Community'));
  out(wrap("Anthropic's first Claude Student Ambassador in Asia (Feb to Sep 2026). Founded IIT Delhi's Claude Builder Club, about 3,000 registered members. Co-organised a hackathon with 300+ participants and 83 submissions.", 76, '   - '));
  out();
  out('  ' + bold('Full PDF  ') + cyan(P.resumePdf));
  out();
}

function showHire() {
  out();
  out('  ' + bold('Hire me') + dim('  (open to 2027 new-grad engineering roles)'));
  out();
  out('  ' + dim('email     ') + green(P.mail));
  out('  ' + dim('github    ') + green(P.github));
  out('  ' + dim('linkedin  ') + green(P.linkedin));
  out('  ' + dim('site      ') + green(P.site));
  out('  ' + dim('resume    ') + green(P.resumePdf));
  out();
  out('  ' + dim('Share this card: ') + bold('npx vaibhav11123'));
  out();
}

function saveVcard() {
  const v = [
    'BEGIN:VCARD', 'VERSION:3.0', 'N:Singh;Vaibhav;;;', 'FN:' + P.name,
    'EMAIL;TYPE=INTERNET:' + P.mail, 'URL:' + P.site, 'URL:' + P.github, 'URL:' + P.linkedin,
    "NOTE:IIT Delhi '27. Open to 2027 new-grad engineering roles.", 'END:VCARD', '',
  ].join('\r\n');
  const file = path.join(process.cwd(), 'vaibhav-singh.vcf');
  try { fs.writeFileSync(file, v); out('\n  ' + green('Saved ') + file + '\n'); }
  catch (e) { out('\n  ' + red('Could not write ' + file + ': ' + e.message) + '\n'); }
}

// ---- Demo: a real stdio probe against two bundled test servers --------------

function mockServer(kind) {
  if (kind === 'ok') {
    let buf = '';
    process.stdin.on('data', (d) => {
      buf += d;
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i); buf = buf.slice(i + 1);
        try {
          const m = JSON.parse(line);
          if (m.method === 'initialize') {
            process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: m.id, result: { protocolVersion: '2024-11-05', capabilities: { tools: {} }, serverInfo: { name: 'docs-search', version: '1.0.0' } } }) + '\n');
          } else if (m.method === 'tools/list') {
            process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: m.id, result: { tools: [{ name: 'search' }, { name: 'fetch' }] } }) + '\n');
          }
        } catch (_) {}
      }
    });
  } else if (kind === 'crash') {
    process.stderr.write("Error: Cannot find module '/srv/search-api/dist/server.js'\n");
    process.exit(1);
  } else if (kind === 'hang') {
    process.stdin.resume(); // reads input, never answers
  }
}

function probe(kind, timeoutMs) {
  return new Promise((resolve) => {
    const t0 = Date.now();
    const child = spawn(process.execPath, [__filename, '--mock-server', kind], { stdio: ['pipe', 'pipe', 'pipe'] });
    let stderr = '', stdout = '', done = false, sentList = false;
    const finish = (r) => { if (done) return; done = true; clearTimeout(timer); try { child.kill(); } catch (_) {} r.ms = Date.now() - t0; r.stderr = stderr.trim(); resolve(r); };
    const timer = setTimeout(() => finish({ ok: false, why: 'timeout' }), timeoutMs);
    child.stderr.on('data', (d) => (stderr += d));
    child.stdout.on('data', (d) => {
      stdout += d;
      for (const line of stdout.split('\n')) {
        if (!line.trim()) continue;
        try {
          const m = JSON.parse(line);
          if (m.id === 1 && !sentList) { sentList = true; child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list' }) + '\n'); }
          if (m.id === 2) finish({ ok: true, tools: m.result.tools.length, name: 'docs-search' });
        } catch (_) {}
      }
    });
    child.on('error', (e) => finish({ ok: false, why: 'spawn', detail: e.message }));
    child.on('exit', (code) => finish({ ok: false, why: 'exit', code }));
    child.stdin.on('error', () => {});
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'card-probe', version: '1' } } }) + '\n');
  });
}

async function demo() {
  out();
  out('  ' + bold('MCP Watchdog, in 20 seconds'));
  out('  ' + dim('Two small test servers ship inside this package. This is a real stdio probe against them,'));
  out('  ' + dim('not a recording. The extension does the same to the servers in your editor config.'));
  out();
  const step = async (label) => { process.stdout.write('  ' + cyan('probe ') + label.padEnd(14)); await sleep(500); };

  await step('docs-search');
  const a = await probe('ok', 3000);
  out(a.ok ? green('healthy') + dim('  initialize ok, ' + a.tools + ' tools, ' + a.ms + ' ms') : red('failed'));
  await sleep(500);

  await step('search-api');
  const b = await probe('crash', 3000);
  out(red('FAILED') + dim('   process exited with code ' + b.code + ' before answering'));
  await sleep(400);
  out('  ' + dim('       stderr: ') + (b.stderr || '(none)'));
  out();
  out('  ' + bold('Doctor'));
  out(wrap('Cause: the server process starts and dies, so this is a path or build problem, not a network or auth problem.', 70, '    '));
  out(wrap("Fix: the command in your config points at a file that does not exist. Rebuild the server or correct the path, then re-probe.", 70, '    '));
  await sleep(500);

  await step('slow-api');
  if (!fast) out(dim('waiting up to 2 s...'));
  const d = await probe('hang', 2000);
  if (!fast) process.stdout.write('\x1b[1A\x1b[2K');
  if (!fast) process.stdout.write('  ' + cyan('probe ') + 'slow-api'.padEnd(14));
  out(red('FAILED') + dim('   no answer to initialize within ' + (d.ms / 1000).toFixed(1) + ' s'));
  out(wrap('Cause: the process is alive but silent. Usually a blocking startup step or a server that never reads stdin. A restart will not help until that is fixed.', 70, '    '));
  out();
  out('  ' + dim('The diagnosis here is a simplified version of the extension\'s Doctor.'));
  out('  ' + dim('Install the real one: https://open-vsx.org/extension/mcp-watchdog/mcp-watchdog'));
  out();
}

// ---- Interactive menu ---------------------------------------------------

// ---- Dreamworld: a tiny local server for the bundled world/ folder -------------
// Binds to 127.0.0.1 only, serves GET/HEAD of files inside world/, makes no outbound requests.
let worldServer = null;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp', '.txt': 'text/plain; charset=utf-8' };
function startWorld(openBrowser) {
  return new Promise((resolve) => {
    if (worldServer) return resolve(worldServer.url);
    const root = path.join(__dirname, 'world');
    const srv = http.createServer((req, res) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
      let p;
      try { p = decodeURIComponent(req.url.split('?')[0]); } catch (e) { res.writeHead(400); return res.end(); }
      if (p === '/') p = '/index.html';
      const file = path.normalize(path.join(root, p));
      if (!file.startsWith(root + path.sep)) { res.writeHead(403); return res.end(); }
      fs.readFile(file, (err, buf) => {
        if (err) { res.writeHead(404); return res.end('not found'); }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Content-Length': buf.length });
        res.end(req.method === 'HEAD' ? undefined : buf);
      });
    });
    srv.listen(0, '127.0.0.1', () => {
      const url = 'http://127.0.0.1:' + srv.address().port + '/';
      worldServer = { srv, url };
      if (openBrowser) openUrl(url);
      resolve(url);
    });
  });
}
function openUrl(url) {
  const cmd = process.platform === 'darwin' ? ['open', [url]] : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : ['xdg-open', [url]];
  try { const ch = spawn(cmd[0], cmd[1], { stdio: 'ignore', detached: true }); ch.on('error', () => {}); ch.unref(); } catch (e) { /* the URL is printed anyway */ }
}
async function world() {
  const url = await startWorld(!has('--no-open'));
  out();
  out('  ' + bold(amber('Dreamworld')) + dim('  a painted road to a castle in the clouds'));
  out('  ' + cyan(url) + dim('   (served from this machine, 127.0.0.1 only)'));
  out('  ' + dim('Scroll, drag or press the arrow keys to ride. Move the mouse to look around.'));
  out('  ' + dim('Needs WebGL. If the browser did not open, copy the link above.'));
  out();
}
async function worldAlone() {
  await world();
  out('  ' + dim('Press Ctrl+C to stop.'));
  out();
  const stop = () => { if (worldServer) worldServer.srv.close(); process.exit(0); };
  process.on('SIGINT', stop); process.on('SIGTERM', stop);
}

const actions = { 1: demo, 2: showProjects, 3: showResume, 4: showHire, 5: saveVcard, 6: world };

function interactive() {
  return new Promise((resolve) => {
    let busy = false;
    const stdin = process.stdin;
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    const end = () => { stdin.setRawMode(false); stdin.pause(); if (worldServer) worldServer.srv.close(); resolve(); };
    printMenu();
    stdin.on('data', async (k) => {
      if (busy) return;
      if (k === '\u0003' || k === 'q' || k === 'Q' || k === '\u001b') { out(); out('  ' + dim('Thanks for stopping by.')); out(); return end(); }
      const fn = actions[k];
      if (!fn) return;
      busy = true;
      await fn();
      printMenu();
      busy = false;
    });
  });
}

function usage() {
  out('npx vaibhav11123            card + menu (menu only in a terminal)');
  out('npx vaibhav11123 --demo     watch MCP Watchdog catch a broken server');
  out('npx vaibhav11123 --projects projects with proof');
  out('npx vaibhav11123 --resume   one-page text resume + PDF link');
  out('npx vaibhav11123 --hire     contact details');
  out('npx vaibhav11123 --vcard    save contact as vaibhav-singh.vcf');
  out('npx vaibhav11123 --world    ride the dreamworld in your browser (local server; --no-open to skip launching)');
  out('flags: --fast (no animation), --no-color');
}

(async () => {
  if (has('--help') || has('-h')) return usage();
  if (has('--demo')) return demo();
  if (has('--projects')) return showProjects();
  if (has('--resume')) return showResume();
  if (has('--hire')) return showHire();
  if (has('--vcard')) return saveVcard();
  if (has('--world')) return worldAlone();
  await intro();
  if (isTTY && !has('--no-menu')) await interactive();
  else { showProjects(); showHire(); out('  ' + dim('Try: npx vaibhav11123 --demo | --resume | --hire')); out(); }
})();
