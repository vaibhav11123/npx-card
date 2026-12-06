#!/usr/bin/env node

// npx vaibhav11123 - Vaibhav Singh's terminal card.
// Zero dependencies. Works on any Node >= 14.

const isTTY = process.stdout.isTTY;
const noColor = !!process.env.NO_COLOR || process.argv.includes('--no-color') || !isTTY;

const c = (code) => (s) => (noColor ? s : `[${code}m${s}[0m`);
const amber = c('38;2;255;180;84');
const cyan = c('38;2;126;232;250');
const green = c('38;2;152;251;152');
const dim = c('2');
const bold = (s) => (noColor ? s : `[1m${s}[0m`);

const WORLD = 'https://vaibhav11123.github.io/';
const GITHUB = 'https://github.com/vaibhav11123';
const MAIL = 'vaibhavsinghiitd28@gmail.com';

// A tiny taste of the endless world, in text.
const sky = noColor
  ? ''
  : '[2m[38;2;126;232;250m' + '      .        *        .            *     .' + '[0m\n' +
    '[2m[38;2;255;180;84m' + '  .        .        ~ endless world ~        .' + '[0m\n';

const rows = [
  ['', ''],
  ['School', "IIT Delhi '27, Production & Industrial Eng"],
  ['Work', 'MCP Watchdog (100+ devs) - AgentCOGS - TPU MoE kernel'],
  ['Badge', 'first Claude Student Ambassador in Asia'],
  ['Offer', "EY Summer '26 intern, pre-placement offer in hand"],
  ['', ''],
  ['GitHub', 'github.com/vaibhav11123'],
  ['World', 'vaibhav11123.github.io'],
  ['Mail', MAIL],
];

const labelW = 7;
const textW = Math.max(...rows.map(([, t]) => t.length));
const innerW = labelW + 2 + textW;
const top = '  ╭' + '─'.repeat(innerW + 4) + '╮';
const bot = '  ╰' + '─'.repeat(innerW + 4) + '╯';
const line = (l, t) =>
  '  ' + amber('│') + '  ' + (l ? dim(l.padEnd(labelW)) : ' '.repeat(labelW)) +
  (t ? '  ' : '  ') + t.padEnd(textW) + '  ' + amber('│');

const out = [];
out.push('');
out.push(cyan('  ~ $') + ' ' + bold('npx vaibhav11123'));
out.push('');
out.push(sky ? sky.replace(/\n$/, '') : null);
out.push(amber(top));
out.push('  ' + amber('│') + ' '.repeat(innerW + 4) + amber('│'));
out.push('  ' + amber('│') + '    ' + bold(amber('Vaibhav Singh')) + ' '.repeat(innerW - 'Vaibhav Singh'.length) + amber('│'));
for (const [l, t] of rows) {
  if (!l && !t) { out.push('  ' + amber('│') + ' '.repeat(innerW + 4) + amber('│')); continue; }
  const text = l === 'GitHub' || l === 'Mail' || l === 'World' ? green(t) : t;
  out.push(line(l, text));
}
out.push('  ' + amber('│') + ' '.repeat(innerW + 4) + amber('│'));
out.push(amber(bot));
out.push('');
out.push(dim('  card: npx vaibhav11123  |  world: ' + WORLD));
out.push('');

console.log(out.filter((x) => x !== null).join('\n'));
