/* 실제 한국어 사전의 무결성: 값은 문자열, {자리표시자} 일치, 보존 토큰 유지. */
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', 'locales', 'ko');
const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.json'));
const PRESERVE = [/`[^`\n]+`/g, /AIGOAT\{[^}\s]*\}/g, /AIGOAT_[A-Z0-9_]+/g, /https?:\/\/[^\s)"'`<>]+/g];
const ph = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');

describe.each(files)('%s', (file) => {
  const dict = JSON.parse(fs.readFileSync(path.join(DIR, file), 'utf8'));

  it('maps strings to strings', () => {
    Object.entries(dict).forEach(([k, v]) => {
      expect(typeof k).toBe('string');
      expect(typeof v).toBe('string');
    });
  });

  it('keeps {placeholders} and protected tokens', () => {
    const bad = [];
    Object.entries(dict).forEach(([k, v]) => {
      if (!v) return;
      if (ph(k) !== ph(v)) bad.push(`placeholder: ${k}`);
      PRESERVE.forEach((re) => (k.match(re) || []).forEach((tok) => { if (!v.includes(tok)) bad.push(`token ${tok}: ${k}`); }));
    });
    expect(bad).toEqual([]);
  });
});
