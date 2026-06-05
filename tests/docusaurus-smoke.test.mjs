import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {join} from 'node:path';

const readBuiltFile = (relativePath) => {
  const filePath = join(process.cwd(), 'build', relativePath);
  assert.equal(existsSync(filePath), true, `Missing build artifact: ${relativePath}`);
  return readFileSync(filePath, 'utf8');
};

const extractSidebarMarkup = (html) => {
  const match = html.match(/aria-label="文档侧边栏"[\s\S]*?<\/nav>/);
  assert.ok(match, 'Expected docs sidebar markup to be present');
  return match[0];
};

test('homepage build artifact exists', () => {
  const html = readBuiltFile('index.html');
  assert.match(html, /CloudOps Hub/);
});

test('existing doc routes still build', () => {
  const aboutHtml = readBuiltFile('about/index.html');
  const kubeHtml = readBuiltFile('cloud-native/kubernetes/index.html');

  assert.match(aboutHtml, /关于本站/);
  assert.match(kubeHtml, /Kubernetes/);
});

test('cloud-native docs sidebar is scoped to cloud-native content', () => {
  const html = readBuiltFile('cloud-native/index.html');
  const sidebar = extractSidebarMarkup(html);

  assert.match(sidebar, /云原生/);
  assert.match(sidebar, /Kubernetes/);
  assert.doesNotMatch(sidebar, /中间件/);
  assert.doesNotMatch(sidebar, /DevOps/);
  assert.doesNotMatch(sidebar, /worklog/);
});

test('middleware docs sidebar is scoped to middleware content', () => {
  const html = readBuiltFile('middleware/index.html');
  const sidebar = extractSidebarMarkup(html);

  assert.match(sidebar, /中间件/);
  assert.match(sidebar, /MySQL/);
  assert.doesNotMatch(sidebar, /云原生/);
  assert.doesNotMatch(sidebar, /DevOps/);
  assert.doesNotMatch(sidebar, /worklog/);
});

test('docs navbar links section labels to their landing docs', () => {
  const html = readBuiltFile('cloud-native/index.html');

  assert.match(html, /<a[^>]+href="\/cloud-native\/"[^>]*>云原生<\/a>/);
  assert.match(html, /<a[^>]+href="\/middleware\/"[^>]*>中间件<\/a>/);
  assert.match(html, /<a[^>]+href="\/devops\/"[^>]*>DevOps<\/a>/);
  assert.match(html, /<a[^>]+href="\/about\/?"[^>]*>关于我<\/a>/);
});
