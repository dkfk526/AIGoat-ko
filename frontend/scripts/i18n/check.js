#!/usr/bin/env node
/*
 * 한국어화 검증 스크립트.
 *   node scripts/i18n/check.js                 전체 요약
 *   node scripts/i18n/check.js --files src/components/killchain   경로 접두어로 범위 제한 (여러 번 가능)
 *   node scripts/i18n/check.js --details      위반 항목을 모두 출력
 *   node scripts/i18n/check.js --json         JSON 출력
 *   node scripts/i18n/check.js --strict       미번역 영어 문구도 오류로 취급
 *
 * 오류(종료코드 1)
 *   E1 tr('...') 키가 사전에 없거나 번역이 비어 있음
 *   E2 사전 JSON 파싱 실패 / 값이 문자열이 아님
 *   E3 {placeholder} 가 원문과 번역에서 다름
 *   E4 보존해야 할 토큰(코드 `...`, 플래그 AIGOAT{..}/AIGOAT_FLAG_*, URL, /api 경로, snake_case 식별자, {{..}})이 번역에서 사라짐
 *   E5 tr() 첫 인자가 문자열 리터럴이 아님 (변수/표현식) – 의도한 경우 줄에 // i18n-ignore
 * 경고
 *   W1 JSX 텍스트/표시용 속성/표시용 객체 속성에 남은 영어 문구 (번역 안 됨)
 *   W2 번역 값에 한글이 없음 (영어 그대로 복사 의심)
 *   W3 콘텐츠 사전 키가 비어 있음 (content-*.json 빈 번역)
 */
const fs = require('fs');
const path = require('path');
const parser = require('@babel/parser');
const traverse = require('@babel/traverse').default;

const FRONT = path.resolve(__dirname, '..', '..');
const SRC = path.join(FRONT, 'src');
const LOCALE_DIR = path.join(SRC, 'i18n', 'locales', 'ko');

const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const filters = [];
args.forEach((a, i) => { if (a === '--files' && args[i + 1]) filters.push(path.resolve(FRONT, args[i + 1])); });

const DISPLAY_ATTRS = new Set(['label', 'title', 'placeholder', 'helperText', 'aria-label', 'alt', 'tooltip',
  'subtitle', 'description', 'emptyText', 'message', 'primary', 'secondary', 'heading', 'caption', 'text',
  'confirmText', 'cancelText', 'confirmLabel', 'cancelLabel', 'hint', 'summary', 'body', 'eyebrow', 'kicker',
  'lede', 'cta', 'ctaLabel', 'buttonLabel', 'actionLabel', 'loadingText', 'noOptionsText', 'headerName']);
const DISPLAY_KEYS = new Set(['label', 'title', 'description', 'subtitle', 'summary', 'tooltip', 'helperText',
  'placeholder', 'text', 'heading', 'caption', 'message', 'hint', 'body', 'detail', 'details', 'lede', 'eyebrow',
  'cta', 'ctaLabel', 'blurb', 'tagline', 'question', 'answer', 'why', 'what', 'how', 'note', 'notes', 'explanation',
  'goal', 'outcome', 'impact', 'mitigation', 'mitigations', 'example', 'takeaway', 'short', 'long', 'intro',
  'headline', 'subhead', 'paragraph', 'paragraphs', 'bullets', 'items', 'steps', 'warning', 'tip', 'emptyText',
  'actionLabel', 'buttonLabel', 'name', 'displayName', 'shortLabel', 'longLabel', 'legend', 'header']);
// 화면 문구가 아닌 것으로 보는 영어 (코드/식별자/브랜드/약어)
const LITERAL_OK = /^(?:[\s\d\W]*|[A-Z0-9_\-:./#%+()&·|]+|AI ?Goat|AIGoat|Cracky|OWASP|MCP|RAG|LLM|API|JSON|URL|ID|OK|NeMo Guardrails?|Ollama|GitHub|MITRE ATLAS|NIST|STRIDE|ASI\d+|LLM\d+|MCP\d+|[a-z]+(?:[_.:/-][a-z0-9]+)+|[a-z][a-zA-Z0-9]+|v?\d+(?:\.\d+)*)$/;

const PRESERVE_RE = [
  /`[^`\n]+`/g,
  /AIGOAT\{[^}\s]*\}/g,
  /AIGOAT_[A-Z0-9_]+/g,
  /https?:\/\/[^\s)"'`<>]+/g,
  /(?<![\w])\/api\/[\w/{}.:-]+/g,
  /\b[a-z][a-z0-9]*_[a-z0-9_]+\b/g,
  /\{\{[^}]+\}\}/g,
];
const PLACEHOLDER_RE = /\{(\w+)\}/g;
const HANGUL = /[가-힣]/;

const errors = [];
const warnings = [];
const err = (code, file, line, msg) => errors.push({ code, file: path.relative(FRONT, file), line, msg });
const warn = (code, file, line, msg) => warnings.push({ code, file: path.relative(FRONT, file), line, msg });

// ---------------------------------------------------------------- 사전
const dicts = {};
const allDict = {};
for (const f of fs.readdirSync(LOCALE_DIR).filter((x) => x.endsWith('.json')).sort()) {
  const full = path.join(LOCALE_DIR, f);
  try {
    const d = JSON.parse(fs.readFileSync(full, 'utf8'));
    dicts[f] = d;
    for (const [k, v] of Object.entries(d)) {
      if (typeof v !== 'string') { err('E2', full, 0, `값이 문자열이 아님: ${k.slice(0, 60)}`); continue; }
      if (v) allDict[k] = v;
    }
  } catch (e) {
    err('E2', full, 0, `JSON 파싱 실패: ${e.message}`);
  }
}

const inScope = (file) => !filters.length || filters.some((p) => file.startsWith(p));

for (const [f, d] of Object.entries(dicts)) {
  const full = path.join(LOCALE_DIR, f);
  if (!inScope(full) && filters.length && !filters.some((p) => p.startsWith(LOCALE_DIR) || LOCALE_DIR.startsWith(p))) continue;
  for (const [k, v] of Object.entries(d)) {
    if (typeof v !== 'string') continue;
    if (!v) {
      if (f.startsWith('content-')) warn('W3', full, 0, `빈 번역: ${k.slice(0, 80)}`);
      continue;
    }
    const pk = [...k.matchAll(PLACEHOLDER_RE)].map((m) => m[1]).sort().join(',');
    const pv = [...v.matchAll(PLACEHOLDER_RE)].map((m) => m[1]).sort().join(',');
    if (pk !== pv) err('E3', full, 0, `{자리표시자} 불일치 [${pk}] vs [${pv}]: ${k.slice(0, 70)}`);
    for (const re of PRESERVE_RE) {
      for (const m of k.match(re) || []) {
        if (!v.includes(m)) err('E4', full, 0, `보존 토큰 누락 "${m}": ${k.slice(0, 70)}`);
      }
    }
    if (/[A-Za-z]{3,}\s+[A-Za-z]{3,}\s+[A-Za-z]{3,}/.test(k) && !HANGUL.test(v)) warn('W2', full, 0, `한글 없음: ${k.slice(0, 70)}`);
  }
}

// ---------------------------------------------------------------- 소스
const walkFiles = (dir, out = []) => {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const st = fs.statSync(full);
    if (st.isDirectory()) {
      if (name === '__tests__' || name === 'i18n' || name === 'node_modules') continue;
      walkFiles(full, out);
    } else if (/\.(js|jsx)$/.test(name) && !/\.test\.jsx?$/.test(name) && name !== 'setupTests.js' && name !== 'setupProxy.js') {
      out.push(full);
    }
  }
  return out;
};

const literalText = (node) => {
  if (!node) return null;
  if (node.type === 'StringLiteral') return node.value;
  if (node.type === 'TemplateLiteral' && node.expressions.length === 0) return node.quasis.map((q) => q.value.cooked).join('');
  return null;
};
const looksEnglish = (s) => {
  if (typeof s !== 'string') return false;
  const t = s.replace(/\s+/g, ' ').trim();
  if (!t || HANGUL.test(t)) return false;
  if (!/[A-Za-z]{2,}/.test(t)) return false;
  if (LITERAL_OK.test(t)) return false;
  return /[A-Za-z]{2,}[^A-Za-z]+[A-Za-z]{2,}/.test(t) || /^[A-Z][a-z]{2,}/.test(t);
};

const stats = {};
const CODE_TAGS = new Set(['code', 'pre', 'CodeBlock', 'kbd', 'samp']);

for (const file of walkFiles(SRC)) {
  if (!inScope(file)) continue;
  const srcText = fs.readFileSync(file, 'utf8');
  const lines = srcText.split('\n');
  const ignored = (line) => (lines[line - 1] || '').includes('i18n-ignore') || (lines[line - 2] || '').includes('i18n-ignore');
  let ast;
  try {
    ast = parser.parse(srcText, { sourceType: 'module', plugins: ['jsx', 'classProperties', 'optionalChaining', 'nullishCoalescingOperator'] });
  } catch (e) {
    err('E2', file, e.loc ? e.loc.line : 0, `문법 오류: ${e.message}`);
    continue;
  }
  const s = (stats[path.relative(FRONT, file)] = { tr: 0, untranslated: 0 });
  traverse(ast, {
    CallExpression(p) {
      const c = p.node.callee;
      if (c.type === 'Identifier' && /^set(Error|Err|Message|Msg|Snackbar|Snack|Toast|Status|Notice|Alert|Success|Feedback|Info|Warning|Banner|Notification|Result)/.test(c.name)) {
        const text = literalText(p.node.arguments[0]);
        const line = p.node.loc.start.line;
        if (looksEnglish(text) && !ignored(line)) {
          s.untranslated += 1;
          warn('W1', file, line, `메시지 ${c.name}: "${text.slice(0, 70)}"`);
        }
        return;
      }
      if (c.type !== 'Identifier' || (c.name !== 'tr' && c.name !== 'tx')) return;
      const line = p.node.loc.start.line;
      const key = literalText(p.node.arguments[0]);
      if (key === null && c.name === 'tx') return;
      if (key === null) {
        if (!ignored(line)) err('E5', file, line, 'tr() 첫 인자가 문자열 리터럴이 아님');
        return;
      }
      s.tr += 1;
      if (!allDict[key] && !allDict[key.trim()]) err('E1', file, line, `번역 없음: ${key.slice(0, 80)}`);
    },
    StringLiteral(p) {
      // JSX 표현식 안의 조건/논리식 문자열: {loading ? 'Saving...' : 'Save'}
      const par = p.parentPath;
      if (!(par.isConditionalExpression() || par.isLogicalExpression())) return;
      let anc = par;
      while (anc && (anc.isConditionalExpression() || anc.isLogicalExpression())) anc = anc.parentPath;
      if (!anc || !anc.isJSXExpressionContainer() || anc.parentPath.isJSXAttribute()) return;
      if (!looksEnglish(p.node.value)) return;
      const line = p.node.loc.start.line;
      if (ignored(line)) return;
      s.untranslated += 1;
      warn('W1', file, line, `JSX 조건식 문자열: "${p.node.value.slice(0, 70)}"`);
    },
    JSXText(p) {
      const v = p.node.value;
      if (!looksEnglish(v)) return;
      let anc = p.parentPath;
      while (anc) {
        if (anc.isJSXElement()) {
          const n = anc.node.openingElement.name;
          if (n.type === 'JSXIdentifier' && CODE_TAGS.has(n.name)) return;
        }
        anc = anc.parentPath;
      }
      const line = p.node.loc.start.line;
      if (ignored(line)) return;
      s.untranslated += 1;
      warn('W1', file, line, `JSX 텍스트: "${v.trim().slice(0, 70)}"`);
    },
    JSXAttribute(p) {
      const name = p.node.name.name;
      if (!DISPLAY_ATTRS.has(name)) return;
      const val = p.node.value;
      let text = null;
      if (val && val.type === 'StringLiteral') text = val.value;
      else if (val && val.type === 'JSXExpressionContainer') text = literalText(val.expression);
      if (!looksEnglish(text)) return;
      const line = p.node.loc.start.line;
      if (ignored(line)) return;
      s.untranslated += 1;
      warn('W1', file, line, `속성 ${name}: "${text.slice(0, 70)}"`);
    },
    ObjectProperty(p) {
      const k = p.node.key;
      const kname = k.type === 'Identifier' ? k.name : k.type === 'StringLiteral' ? k.value : null;
      if (!kname || !DISPLAY_KEYS.has(kname)) return;
      const check = (node) => {
        const text = literalText(node);
        if (!looksEnglish(text)) return;
        const line = node.loc.start.line;
        if (ignored(line)) return;
        s.untranslated += 1;
        warn('W1', file, line, `객체 ${kname}: "${text.slice(0, 70)}"`);
      };
      const v = p.node.value;
      if (v.type === 'ArrayExpression') v.elements.forEach((e) => e && check(e));
      else check(v);
    },
  });
}

// ---------------------------------------------------------------- 출력
const byCode = (list) => list.reduce((a, x) => ((a[x.code] = (a[x.code] || 0) + 1), a), {});
const strictFail = flag('--strict') && warnings.some((w) => w.code === 'W1');
const result = {
  ok: errors.length === 0 && !strictFail,
  errors: byCode(errors),
  warnings: byCode(warnings),
  dictionary: Object.fromEntries(Object.entries(dicts).map(([f, d]) => [f, {
    keys: Object.keys(d).length, translated: Object.values(d).filter((v) => typeof v === 'string' && v).length }])),
  topUntranslatedFiles: Object.entries(stats).filter(([, v]) => v.untranslated).sort((a, b) => b[1].untranslated - a[1].untranslated)
    .slice(0, 25).map(([f, v]) => `${f}: ${v.untranslated}`),
};
if (flag('--json')) {
  console.log(JSON.stringify({ ...result, errorList: errors, warningList: flag('--details') ? warnings : undefined }, null, 2));
} else {
  console.log('== 사전 ==');
  for (const [f, v] of Object.entries(result.dictionary)) console.log(`  ${f.padEnd(26)} 키 ${String(v.keys).padStart(5)} / 번역 ${String(v.translated).padStart(5)}`);
  console.log('== 오류 ==', JSON.stringify(result.errors));
  console.log('== 경고 ==', JSON.stringify(result.warnings));
  if (result.topUntranslatedFiles.length) {
    console.log('== 미번역 영어가 많은 파일 ==');
    result.topUntranslatedFiles.forEach((x) => console.log('  ' + x));
  }
  const show = flag('--details') ? [...errors, ...warnings] : errors.slice(0, 60);
  if (show.length) {
    console.log(flag('--details') ? '== 상세 ==' : '== 오류 상세(최대 60) ==');
    show.forEach((x) => console.log(`  ${x.code} ${x.file}:${x.line} ${x.msg}`));
  }
  console.log(result.ok ? 'RESULT: PASS' : 'RESULT: FAIL');
}
process.exit(result.ok ? 0 : 1);
