// Run: node test.cjs [path-to-chromium]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
function localAsset(url) {
  return path.join(__dirname, url.split('?')[0]);
}
const script = fs.readFileSync(localAsset(html.match(/<script defer src="([^"]+)"/)[1]), 'utf8');
const css = fs.readFileSync(localAsset(html.match(/rel="stylesheet" href="([^"]+)"/)[1]), 'utf8');
const syntax = spawnSync(process.execPath, ['--check'], { input: script, encoding: 'utf8' });
assert.equal(syntax.status, 0, syntax.stderr);
const projects = [
  ['Hunter Worlds', 'https://hunterworld.space/'],
  ['Political World', 'https://discord.com/invite/6G7dU3k3Zc'],
  ['LexiGPT', 'https://discord.gg/t3WAAPPq2j'],
];
for (const [name, url] of projects) {
  assert.ok(html.includes(`href="${url}"`), name);
  assert.ok(html.includes(`<b>${name}</b>`), name);
}
for (const removed of ['MultiTool', 'AHK-mw', 'Itzhak-navon', 'artix-bspwm-dotfiles', 'Кабилджон', 'track-title', 'badge-chip', 'badge-icon', 'HypeSquad', 'project-tag', 'Боты & Автоматизация', 'FastAPI', 'Redis', 'SQLite', 'SQLAlchemy']) {
  assert.ok(!html.includes(removed), `removed: ${removed}`);
}
assert.ok(html.includes('disnake, Discordeno, JavaScript'));
assert.ok(html.includes('SQL, MongoDB, PostgreSQL'));
assert.ok(html.includes('href="https://funpay.com/users/9685101/"'));
assert.match(css, /:focus-visible\s*\{\s*outline:\s*2px solid/);
assert.ok(!html.includes('noindex'));
assert.match(html, /<audio loop /);
assert.ok(html.includes('id="sound"'));
for (const match of html.matchAll(/(?:href|src)="(assets\/[^"]+)"/g)) {
  assert.ok(fs.existsSync(localAsset(match[1])), match[1]);
}
const browser = process.argv[2];
if (!browser) {
  console.log('PASS syntax and verified project links. Pass Chromium path for interaction tests.');
  process.exit(0);
}
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mamont1k-test-'));
const checks = `<script>
window.addEventListener('load', async () => {
  const check = (value, message) => { if (!value) throw new Error(message); };
  try {
    const cards = [...document.querySelectorAll('a.project')];
    check(JSON.stringify(cards.map(card => [card.querySelector('b').textContent, card.href])) === JSON.stringify(${JSON.stringify(projects)}), 'project destinations');
    check(cards.every(card => card.target === '_blank' && card.relList.contains('noopener')), 'project tabs');
    const stack = document.querySelector('details.stack');
    stack.querySelector('summary').click();
    check(stack.open && stack.querySelector('dl').offsetHeight > 0, 'stack expands');
    check(document.documentElement.scrollWidth <= innerWidth, 'no horizontal overflow');
    check(!document.querySelector('audio').controls && document.querySelector('#sound'), 'single audio control');
    check(document.querySelector('#handle').textContent === '_mamont1k_', 'Discord handle');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      check(document.querySelector('video').paused, 'background paused');
    }
    document.body.dataset.test = 'PASS';
  } catch (error) { document.body.dataset.test = 'FAIL: ' + error.message; }
});
</script>`;
try {
  const file = path.join(dir, 'test.html');
  // Avoid external dependencies/network in a deterministic interaction test.
  const fixture = html
    .replace(/<link[^>]*>/g, '')
    .replace(/<script defer[^>]*><\/script>/, '')
    .replace(/(?:src|data-src)="assets\/[^"]+"/g, '')
    .replace('</head>', () => '<style>' + css + '</style></head>')
    .replace('</body>', () => '<script>' + script + '</script>' + checks + '</body>');
  fs.writeFileSync(file, fixture);
  for (const [width, height] of [[375, 667], [375, 900], [1024, 900]]) for (const reduced of [false, true]) {
    const result = spawnSync(browser, ['--headless', '--no-sandbox', '--disable-gpu', '--allow-file-access-from-files', `--window-size=${width},${height}`, ...(reduced ? ['--force-prefers-reduced-motion=reduce'] : []), '--dump-dom', '--virtual-time-budget=1000', 'file://' + file], { encoding: 'utf8', timeout: 15000 });
    assert.equal(result.status, 0, result.stderr);
    assert.ok(result.stdout.includes('data-test="PASS"'), result.stdout.match(/data-test="[^"]*"/)?.[0] || result.stderr);
    console.log(`PASS ${width}px, reduced-motion=${reduced}: projects, stack, audio control, overflow`);
  }
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}