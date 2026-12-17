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
import refPayloads from './ref-payloads.json';
import refShop from './ref-shop.json';
import refLabs from './ref-labs.json';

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

/**
 * 참고 번역 (ref-*.json). 화면에는 영어 원문을 그대로 두고(공격 표면·실제로 보내는 문장이므로)
 * "번역 보기" 버튼이나 마우스 오버 툴팁에서만 보여 준다. UI_DICT·CONTENT_DICT 와 섞지 않는다.
 *  - ref-payloads.json : 실습 예시 프롬프트(example_payloads)
 *  - ref-shop.json     : 쇼핑몰 시드 데이터(상품·리뷰·티켓·쿠폰·지식베이스·MCP 서버 이름). scripts/i18n/extract_ref.py
 *  - ref-labs.json     : 화면 코드에 있는 실습용 원문(백엔드/에이전트로 보내는 예시 문서·티켓·질문, ATLAS 기법 이름 등)
 */
export const REF_DICT = Object.assign({}, clean(refLabs), clean(refShop), clean(refPayloads));
export const PAYLOAD_DICT = REF_DICT;
