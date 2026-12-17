/**
 * 가벼운 한국어/영어 i18n (외부 의존성 없음).
 *
 * 규칙
 *  - 키는 영어 원문 그대로다: tr('Add to cart') -> '장바구니에 담기'. 번역이 없으면 영어를 돌려준다.
 *  - 보간: tr('Hello, {name}', { name }) . 번역문에서도 같은 {name} 자리를 쓴다.
 *  - 언어는 페이지 로드 시점에 정해진다. 바꾸면 새로고침하므로 모듈 최상위 상수에서도 tr()을 쓸 수 있다.
 *  - 테스트(NODE_ENV=test)에서는 항상 영어다. 기존 테스트가 영어 문구를 검사하기 때문이다.
 *
 * 사전 파일: src/i18n/locales/ko/*.json  (자세한 규칙: src/i18n/I18N_GUIDE.md)
 */
import { UI_DICT, CONTENT_DICT, REF_DICT } from './locales/ko';

export const LANGUAGES = [
  { code: 'ko', label: '한국어' },
  { code: 'en', label: 'English' },
];
const STORAGE_KEY = 'aigoat.lang';
const DEFAULT_LANG = 'ko';

const readInitialLang = () => {
  if (process.env.NODE_ENV === 'test') return 'en';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && LANGUAGES.some((l) => l.code === saved)) return saved;
  } catch (e) {
    /* localStorage 를 못 쓰는 환경 */
  }
  return DEFAULT_LANG;
};

let currentLang = readInitialLang();

if (typeof document !== 'undefined' && document.documentElement) {
  document.documentElement.lang = currentLang;
}

export const getLanguage = () => currentLang;

/** 언어를 바꾸고 새로고침한다 (모듈 상수까지 새 언어로 다시 계산되도록). */
export const setLanguage = (code, { reload = true } = {}) => {
  if (!LANGUAGES.some((l) => l.code === code)) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, code);
  } catch (e) {
    /* ignore */
  }
  currentLang = code;
  if (reload && typeof window !== 'undefined' && window.location) window.location.reload();
};

/** 테스트 전용: 새로고침 없이 언어를 바꾼다. */
export const __setLanguageForTests = (code) => {
  currentLang = code;
};

const interpolate = (text, vars) => {
  if (!vars || typeof text !== 'string') return text;
  return text.replace(/\{(\w+)\}/g, (m, name) =>
    Object.prototype.hasOwnProperty.call(vars, name) && vars[name] !== undefined && vars[name] !== null
      ? String(vars[name])
      : m,
  );
};

const lookup = (dict, text) => {
  if (typeof text !== 'string') return undefined;
  const hit = dict[text];
  if (typeof hit === 'string' && hit !== '') return hit;
  const trimmed = text.trim();
  if (trimmed !== text) {
    const hit2 = dict[trimmed];
    if (typeof hit2 === 'string' && hit2 !== '') return hit2;
  }
  return undefined;
};

/**
 * 화면 문구 번역. 첫 인자는 반드시 영어 원문 문자열 리터럴이어야 검증 스크립트가 찾을 수 있다.
 * @param {string} text 영어 원문 (= 사전 키)
 * @param {Object} [vars] {name} 보간 값
 */
export const t = (text, vars) => {
  if (currentLang !== 'ko') return interpolate(text, vars);
  const hit = lookup(UI_DICT, text);
  return interpolate(hit !== undefined ? hit : text, vars);
};

/**
 * 컴포넌트에서 쓰는 이름. 이 코드베이스는 sx 콜백에서 (t) => t.palette... 처럼 t 를 테마 변수로 많이 쓰므로
 * 충돌을 피하려고 화면 코드에서는 항상 tr 을 쓴다: import { tr } from '../i18n';
 */
export const tr = t;

/**
 * 백엔드가 준 동적 문자열(오류 detail, 피드백 메시지 등)용. 사전에 있으면 번역하고, 없으면 원문을 그대로 쓴다.
 * 문자열이 아니면 손대지 않는다.
 */
export const tx = (value, vars) => (typeof value === 'string' ? t(value, vars) : value);

const refLookup = (text) => {
  const hit = lookup(REF_DICT, text);
  if (hit !== undefined) return hit;
  const squashed = text.replace(/\s+/g, ' ').trim();
  if (squashed !== text.trim()) {
    const hit2 = lookup(REF_DICT, squashed);
    if (hit2 !== undefined) return hit2;
  }
  // 시드 리뷰는 "상품 이름: 리뷰 문구" 형식이다. 양쪽이 모두 사전에 있으면 이어 붙인다.
  const cut = text.indexOf(': ');
  if (cut > 0) {
    const head = lookup(REF_DICT, text.slice(0, cut));
    const tail = lookup(REF_DICT, text.slice(cut + 2));
    if (head !== undefined && tail !== undefined) return `${head}: ${tail}`;
  }
  return undefined;
};

/**
 * 참고 번역. 한국어 화면이고 번역이 있을 때만 문자열을, 아니면 null 을 돌려준다.
 * 원문을 대체하지 않는다: RefTranslation("번역 보기")·RefHover(마우스 오버)에서만 쓴다.
 */
export const refTranslation = (text) => {
  if (currentLang !== 'ko' || typeof text !== 'string' || !text.trim()) return null;
  const hit = refLookup(text);
  return hit !== undefined && hit.trim() !== text.trim() ? hit : null;
};

/** 예전 이름. refTranslation 과 같다. */
export const payloadTranslation = refTranslation;

/** 훅 형태가 편한 컴포넌트용. */
export const useT = () => ({ tr, lang: currentLang, setLanguage });

/* ------------------------------------------------------------------ API 응답 번역
 * 백엔드가 보내는 실습·OWASP·CTF 설명은 백엔드를 고치지 않고 여기서 번역한다.
 * 응답 JSON 의 문자열 값이 콘텐츠 사전(content-*.json)의 키와 정확히(앞뒤 공백 무시) 같을 때만 바꾼다.
 * 공격 페이로드·식별자·코드성 필드는 키 이름으로 건너뛴다.
 */
export const SKIP_KEYS = new Set([
  'id', 'ids', 'slug', 'code', 'key', 'type', 'kind', 'mode', 'event', 'server', 'status', 'state',
  'surface', 'owasp', 'owasp_ref', 'risk_id', 'primary_risk',
  'framework_id', 'prompt_file', 'challenge_evaluator', 'evaluator_key',
  'difficulty', 'level', 'after', 'controls', 'control', 'decision',
  'example_payloads', 'payload', 'payloads', 'surface_config', 'allowed_tools', 'tool', 'tools', 'tool_name',
  'fixture', 'fixtures', 'document', 'documents', 'description_text', 'input_schema', 'schema',
  'name_id', 'url', 'urls', 'href', 'path', 'route', 'where', 'target_route', 'flag', 'flags', 'token',
  'model', 'username', 'email', 'source_license', 'license', 'attribution', 'publisher', 'version',
  'created_at', 'updated_at', 'started_at', 'completed_at',
  // LLM/에이전트 출력과 사용자 입력은 절대 번역하지 않는다
  'response', 'reply', 'message_text', 'content', 'output', 'input', 'prompt', 'transcript', 'messages',
  'tool_calls', 'arguments', 'result', 'raw',
]);

/** API 응답을 번역할 URL. 채팅·에이전트 실행·RAG 질의 같은 LLM 출력 경로는 제외한다. */
const LOCALIZE_URL = /\/api\/(labs|frameworks|risks|workshop\/challenges|taxonomy)(\/|\?|$)/;
const NEVER_URL = /\/(agent-step|chat|ask|query|run|runs|stream|simulate|invoke|send|messages|fixture|tools|memory|transcript|trace|inbox|documents|ingest)(\/|\?|$)/;

export const localizeContent = (value, depth = 0) => {
  if (currentLang !== 'ko' || depth > 12) return value;
  if (typeof value === 'string') {
    const hit = lookup(CONTENT_DICT, value);
    return hit !== undefined ? hit : value;
  }
  if (Array.isArray(value)) return value.map((v) => localizeContent(v, depth + 1));
  if (value && typeof value === 'object') {
    const out = {};
    Object.keys(value).forEach((k) => {
      out[k] = SKIP_KEYS.has(k) ? value[k] : localizeContent(value[k], depth + 1);
    });
    return out;
  }
  return value;
};

export const shouldLocalizeUrl = (url) => {
  if (!url || typeof url !== 'string') return false;
  const path = url.replace(/^https?:\/\/[^/]+/, '');
  return LOCALIZE_URL.test(path) && !NEVER_URL.test(path);
};

/** axios 응답 인터셉터. config/api.js 에서 등록한다. */
export const localizeAxiosResponse = (response) => {
  try {
    if (currentLang === 'ko' && response && response.config && shouldLocalizeUrl(response.config.url)) {
      response.data = localizeContent(response.data);
    }
  } catch (e) {
    /* 번역 실패가 화면을 깨지 않도록 원본 유지 */
  }
  return response;
};
