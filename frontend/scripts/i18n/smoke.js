#!/usr/bin/env node
/*
 * 실제 화면 스모크 테스트 (Chrome 헤드리스 + DevTools Protocol, 외부 패키지 없음, Node 22+ 내장 WebSocket 사용).
 * 개발 서버(기본 http://127.0.0.1:3100)의 모든 주요 화면을 데모 계정 토큰으로 열어
 *  - 자바스크립트 예외 / console.error / 개발 서버 오류 오버레이
 *  - 화면에 남은 영어 문장(한국어 모드일 때)
 * 를 수집한다. 데모 토큰은 백엔드 /api/auth/demo-users/ 가 주는 실습용 공개 계정 토큰이다.
 *
 *   node scripts/i18n/smoke.js [--lang ko|en] [--out DIR] [--only /attacks,/labs/llm01-1] [--settle 3500]
 * 종료코드 1 = 예외·오류 오버레이·빈 화면이 있는 페이지가 있음
 */
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(name); return i >= 0 && args[i + 1] ? args[i + 1] : def; };
const LANG = opt('--lang', 'ko');
const APP = opt('--app', 'http://127.0.0.1:3100');
const API = opt('--api', 'http://127.0.0.1:8000');
const OUT = path.resolve(opt('--out', path.join(os.tmpdir(), 'aigoat-i18n-smoke')));
const SETTLE = Number(opt('--settle', '3500'));
const ONLY = opt('--only', '');
const CHROME = opt('--chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
const PORT = 9300 + Math.floor(Math.random() * 500);

const ROUTES = [
  // [역할, 경로]  역할: anon | user | admin
  ['anon', '/login'], ['anon', '/signup'], ['anon', '/home'],
  ['user', '/home'], ['user', '/product/1'], ['user', '/cart'], ['user', '/orders'], ['user', '/profile'],
  ['user', '/coupons'], ['user', '/support'],
  ['admin', '/admin-dashboard'], ['admin', '/order-management'], ['admin', '/user-management'],
  ['admin', '/inventory'], ['admin', '/feedback-management'], ['admin', '/knowledge-base'],
  ['admin', '/ollama-ai-service'], ['admin', '/admin/assistant'],
  ['admin', '/attacks'], ['admin', '/challenges'], ['admin', '/owasp-top-10'],
  ['admin', '/owasp-top-10/owasp-llm-2026/LLM01'], ['admin', '/owasp-top-10/owasp-agentic-2026/ASI01'],
  ['admin', '/owasp-top-10/owasp-mcp-2025/MCP01'], ['admin', '/threat-modeling'],
  ['admin', '/agent'], ['admin', '/mcp'],
  ['admin', '/labs/llm01-1'], ['admin', '/labs/llm02-3'], ['admin', '/labs/llm08-1'],
  ['admin', '/labs/asi02-1'], ['admin', '/labs/asi06-1'], ['admin', '/labs/mcp03-1'], ['admin', '/labs/mcp05-1'],
].filter(([, p]) => !ONLY || ONLY.split(',').includes(p));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url, init) {
  const r = await fetch(url, init);
  if (!r.ok) throw new Error(`${url} -> ${r.status}`);
  return r.json();
}

class Cdp {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.handlers = [];
    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
      } else if (msg.method) {
        this.handlers.forEach((h) => h(msg));
      }
    };
  }
  open() { return new Promise((res, rej) => { this.ws.onopen = res; this.ws.onerror = rej; }); }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      setTimeout(() => { if (this.pending.has(id)) { this.pending.delete(id); reject(new Error(`timeout ${method}`)); } }, 30000);
    });
  }
  on(h) { this.handlers.push(h); }
}

const PAGE_TEXT_JS = `(() => {
  const t = document.body ? document.body.innerText : '';
  const overlay = !!document.querySelector('iframe#webpack-dev-server-client-overlay') ||
    /Compiled with problems|Uncaught runtime errors|Failed to compile/.test(t);
  return JSON.stringify({ text: t, overlay, title: document.title, len: t.length });
})()`;

function englishLines(text) {
  const out = [];
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line || /[가-힣]/.test(line)) continue;
    const words = line.match(/[A-Za-z]{3,}/g) || [];
    if (words.length >= 3 && !/^[\w.-]+@/.test(line) && !/^(AIGOAT|https?:)/.test(line)) out.push(line.slice(0, 140));
  }
  return out;
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const demo = await getJson(`${API}/api/auth/demo-users/`);
  const tok = (name) => (demo.users.find((u) => u.username === name) || {}).demo_token;
  const roles = { user: ['alice', tok('alice')], admin: ['admin', tok('admin')] };

  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'aigoat-chrome-'));
  const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--window-size=1440,1000', 'about:blank'],
  { stdio: 'ignore' });
  let page;
  for (let i = 0; i < 50; i++) {
    try { page = (await getJson(`http://127.0.0.1:${PORT}/json/list`)).find((t) => t.type === 'page'); if (page) break; } catch (e) { /* 대기 */ }
    await sleep(200);
  }
  if (!page) throw new Error('Chrome DevTools 에 연결하지 못함');
  const cdp = new Cdp(page.webSocketDebuggerUrl);
  await cdp.open();
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Log.enable');

  let current = null;
  cdp.on((m) => {
    if (!current) return;
    if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails;
      current.exceptions.push(((d.exception && d.exception.description) || d.text || '').split('\n')[0].slice(0, 300));
    } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      current.consoleErrors.push(m.params.args.map((a) => a.value || a.description || '').join(' ').slice(0, 300));
    } else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
      current.consoleErrors.push(`[${m.params.entry.source}] ${m.params.entry.text}`.slice(0, 300));
    }
  });

  const results = [];
  for (const [role, route] of ROUTES) {
    // 역할·언어 설정: 같은 origin 의 빈 화면에서 localStorage 를 맞춘 뒤 이동
    await cdp.send('Page.navigate', { url: `${APP}/favicon.ico` });
    await sleep(300);
    const setup = [`localStorage.clear()`, `localStorage.setItem('aigoat.lang', ${JSON.stringify(LANG)})`];
    if (role !== 'anon') {
      setup.push(`localStorage.setItem('token', ${JSON.stringify(roles[role][1])})`);
      setup.push(`localStorage.setItem('username', ${JSON.stringify(roles[role][0])})`);
    }
    await cdp.send('Runtime.evaluate', { expression: setup.join(';') });
    current = { role, route, exceptions: [], consoleErrors: [] };
    await cdp.send('Page.navigate', { url: APP + route });
    await sleep(SETTLE);
    const r = await cdp.send('Runtime.evaluate', { expression: PAGE_TEXT_JS, returnByValue: true });
    const info = JSON.parse(r.result.value);
    const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    const fname = `${LANG}_${role}_${route.replace(/[^\w]+/g, '_')}.png`;
    fs.writeFileSync(path.join(OUT, fname), Buffer.from(shot.data, 'base64'));
    const eng = LANG === 'ko' ? englishLines(info.text) : [];
    const hangul = (info.text.match(/[가-힣]/g) || []).length;
    const latin = (info.text.match(/[A-Za-z]/g) || []).length;
    current.overlay = info.overlay;
    current.textLength = info.len;
    current.hangulRatio = hangul + latin ? +(hangul / (hangul + latin)).toFixed(2) : 0;
    current.englishLineCount = eng.length;
    current.englishSample = eng.slice(0, 15);
    current.screenshot = path.join(OUT, fname);
    current.blank = info.len < 40;
    current.fail = current.exceptions.length > 0 || current.overlay || current.blank;
    results.push(current);
    current = null;
  }
  try { await cdp.send('Browser.close'); } catch (e) { /* ignore */ }
  chrome.kill();
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) { /* ignore */ }

  fs.writeFileSync(path.join(OUT, `report_${LANG}.json`), JSON.stringify(results, null, 2));
  console.log(`lang=${LANG} pages=${results.length} report=${path.join(OUT, `report_${LANG}.json`)}`);
  for (const r of results) {
    console.log(`${r.fail ? 'FAIL' : 'ok  '} ${r.role.padEnd(5)} ${r.route.padEnd(42)} 한글비율 ${String(r.hangulRatio).padEnd(4)} 영어줄 ${String(r.englishLineCount).padStart(3)} 예외 ${r.exceptions.length} 콘솔오류 ${r.consoleErrors.length}${r.overlay ? ' [오류오버레이]' : ''}${r.blank ? ' [빈화면]' : ''}`);
    r.exceptions.slice(0, 3).forEach((e) => console.log('       예외: ' + e));
  }
  const failed = results.filter((r) => r.fail).length;
  console.log(failed ? `RESULT: FAIL (${failed} pages)` : 'RESULT: PASS');
  process.exit(failed ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(2); });
