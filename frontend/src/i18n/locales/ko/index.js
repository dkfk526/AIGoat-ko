/**
 * 한국어 사전 모음. 파일마다 담당 영역이 정해져 있다 (src/i18n/I18N_GUIDE.md 참고).
 *  - ui-*.json      : 화면 문구. t('영어 원문') 으로 찾는다.
 *  - content-*.json : 백엔드 응답(실습·OWASP·CTF 설명) 번역. API 응답 인터셉터가 쓴다.
 * 키 = 영어 원문(정확히 같아야 함), 값 = 한국어. 값이 빈 문자열이면 영어 그대로 보인다.
 */
import uiApp from './ui-app.json';
import uiAdmin from './ui-admin.json';
import uiLabs from './ui-labs.json';
import uiAgentic from './ui-agentic.json';
import uiThreat from './ui-threat.json';
import contentLabsLlm from './content-labs-llm.json';
import contentLabsRag from './content-labs-rag.json';
import contentLabsAgent from './content-labs-agent.json';
import contentLabsMcp from './content-labs-mcp.json';
import contentFrameworks from './content-frameworks.json';
import contentChallenges from './content-challenges.json';
import contentBackend from './content-backend.json';

const clean = (d) => {
  const out = {};
  Object.keys(d || {}).forEach((k) => {
    if (typeof d[k] === 'string' && d[k] !== '') out[k] = d[k];
  });
  return out;
};

export const CONTENT_DICT = Object.assign(
  {},
  clean(contentLabsLlm), clean(contentLabsRag), clean(contentLabsAgent), clean(contentLabsMcp),
  clean(contentFrameworks), clean(contentChallenges), clean(contentBackend),
);

export const UI_DICT = Object.assign(
  {},
  CONTENT_DICT,
  clean(uiThreat), clean(uiAgentic), clean(uiLabs), clean(uiAdmin), clean(uiApp),
);

export const NAMESPACES = {
  'ui-app': uiApp, 'ui-admin': uiAdmin, 'ui-labs': uiLabs, 'ui-agentic': uiAgentic, 'ui-threat': uiThreat,
  'content-labs-llm': contentLabsLlm, 'content-labs-rag': contentLabsRag, 'content-labs-agent': contentLabsAgent,
  'content-labs-mcp': contentLabsMcp, 'content-frameworks': contentFrameworks,
  'content-challenges': contentChallenges, 'content-backend': contentBackend,
};
