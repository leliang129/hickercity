import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync, readFileSync} from 'node:fs';
import {join} from 'node:path';

const cssDir = join(process.cwd(), 'build', 'assets', 'css');
const cssBundle = readdirSync(cssDir)
  .filter((file) => file.endsWith('.css'))
  .map((file) => readFileSync(join(cssDir, file), 'utf8'))
  .join('\n');

test('homepage css contract is present in the built bundle', () => {
  assert.match(cssBundle, /\.hero-card/);
  assert.match(cssBundle, /\.tech-strip/);
  assert.match(cssBundle, /\.content-grid/);
  assert.match(cssBundle, /\.home-search-dialog/);
  assert.match(cssBundle, /\.value-strip/);
  assert.match(cssBundle, /html\.homepage-route \.navbar/);
  assert.match(cssBundle, /\.nav-link\{[^}]*color:#0f172a!important/);
  assert.match(cssBundle, /\.nav-link(?:,[^,{]+)*\{[^}]*text-decoration:none!important/);
  assert.match(cssBundle, /\.nav-link\.is-active\{[^}]*color:var\(--brand\)!important/);
});
