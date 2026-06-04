import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';

const homepage = readFileSync(join(process.cwd(), 'build', 'index.html'), 'utf8');

test('homepage contains translated hero content', () => {
  assert.match(homepage, /专注<em>云原生<\/em>技术分享与实践/);
  assert.match(homepage, /开始阅读/);
  assert.match(homepage, /关于我/);
});

test('homepage contains translated navigation and tech strip', () => {
  assert.match(homepage, /主导航/);
  assert.match(homepage, /Kubernetes/);
  assert.match(homepage, /Prometheus/);
  assert.match(homepage, /查看更多技术分类/);
});

test('homepage contains translated content panels and search shell markers', () => {
  assert.match(homepage, /热门文章/);
  assert.match(homepage, /最新文章/);
  assert.match(homepage, /最近更新/);
  assert.match(homepage, /关于本站/);
  assert.match(homepage, /站点价值/);
  assert.match(homepage, /data-home-search-open/);
  assert.match(homepage, /data-home-theme-toggle/);
});

test('homepage carries the SSR html class hook for route-scoped chrome overrides', () => {
  assert.match(homepage, /<html[^>]*class="[^"]*homepage-route[^"]*"/);
});
