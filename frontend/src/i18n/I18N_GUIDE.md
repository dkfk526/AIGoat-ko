# AIGoat 한국어화 가이드 (작업자용)

## 구조
- `src/i18n/index.js`: `tr()`(화면 문구), `tx()`(백엔드가 준 동적 문자열), API 응답 인터셉터(`localizeContent`).
- 언어는 페이지 로드 때 정해지고, 전환하면 새로고침한다. 그래서 모듈 최상위 상수에서도 `tr()`를 써도 된다.
- 테스트(`NODE_ENV=test`)는 항상 영어다. 영어 모드에서 `tr()`는 원문을 그대로 돌려주므로 **영어 원문을 한 글자도 바꾸지 말 것**(공백·구두점 포함). 바꾸면 기존 테스트가 깨진다.
- 사전: `src/i18n/locales/ko/*.json`. 키는 영어 원문, 값은 한국어다. 파일마다 담당이 정해져 있다.

| 파일 | 담당 범위 |
|---|---|
| ui-app.json | App.js, Header, 쇼핑몰·사용자 화면, ChatBot, 지원, Ollama 상태 |
| ui-admin.json | 관리자 화면(Admin*, UserManagement, Inventory, Feedback, KnowledgeBase, admin/AdminAssistantPage, DefenseLevelToggle) |
| ui-labs.json | AttacksPage, LabWorkspace, labs/, ChallengePage, OWASP·Risk 페이지, common/, rag/, config/learningPath.js, utils/*, hooks/ |
| ui-agentic.json | agent/, killchain/, mcp/ |
| ui-threat.json | ThreatModelingPage, threatModeling/, data/threatModeling/ |
| content-labs-*.json, content-frameworks.json, content-challenges.json | 백엔드 응답 번역(키는 `scripts/i18n/extract_content.py`가 자동 생성, 값만 채움) |
| content-backend.json | 그 밖의 백엔드 메시지(실습 제출 피드백, 오류 detail 등) |
| ref-payloads.json, ref-shop.json, ref-labs.json | **참고 번역**. 원문을 바꾸지 않고 "번역 보기"·마우스 오버로만 보여 준다(아래 "참고 번역" 절) |

## 코드 규칙
1. `import { tr } from '<상대경로>/i18n';` 처럼 이름은 **반드시 `tr`**을 쓴다. 이 코드베이스는 `sx={{ color: (t) => t.palette... }}`처럼 `t`를 테마 변수로 많이 쓰므로 `t`를 쓰면 충돌한다.
2. 화면에 보이는 문구만 감싼다: `tr('Add to cart')`. 첫 인자는 **문자열 리터럴**이어야 한다(검증 스크립트가 키를 찾는다). 같은 문자열을 사전 파일에 `"Add to cart": "장바구니에 담기"`로 추가한다.
3. 변수가 들어가면 템플릿을 하나로 만든다: `tr('{count} labs completed', { count })`. 조각을 이어 붙이지 말 것(한국어 어순이 깨진다). 번역문에도 같은 `{count}`를 넣는다.
4. 백엔드가 준 문자열을 표시할 때(오류 `detail`, 피드백 메시지 등)는 `tx(value)`를 쓴다. 사전에 있으면 번역하고 없으면 원문을 보여준다. 이 경우 리터럴 규칙의 예외다.
5. **감싸면 안 되는 것**
   - 로직에 쓰이는 문자열: 비교(`=== 'Completed'`), 키, id, 라우트, API 파라미터, className, data-testid, localStorage 키, enum 값
   - LLM·에이전트·백엔드로 **보내는** 텍스트: 예시 공격 프롬프트, 프리셋 메시지, 페이로드 버튼 값, 기본 입력값. 이건 공격 재현성이 걸려 있어서 영어로 둔다.
   - 코드 블록, 플래그(`AIGOAT{...}`), 도구 이름(`issue_refund`), 경로, 모델 이름, 브랜드(AI Goat, Cracky, OWASP, MCP, RAG, NeMo Guardrails, Ollama)
   - 상품명이나 DB 데이터처럼 API에서 오는 쇼핑몰 데이터. 공격 표면이라 번역하지 않는다.
   - 위 두 가지(보내는 텍스트, 쇼핑몰 데이터)는 원문을 그대로 두고 **참고 번역**을 붙인다(아래 절).
6. 의도적으로 영어로 둔 문구가 검증 경고(W1)에 걸리면, 그 줄이나 바로 윗줄에 `// i18n-ignore`(JSX 안에서는 `{/* i18n-ignore */}`)를 단다.
7. 담당이 아닌 파일은 고치지 않는다. 공용 컴포넌트를 바꿔야 하면 보고서에 적는다.
8. 테스트 파일(`__tests__`)과 영어 원문의 문구는 바꾸지 않는다. 동작과 로직, 스타일도 바꾸지 않는다.

## 번역 문체
- 문장은 합니다체로 쓴다("~합니다", "~하세요"). 버튼과 짧은 라벨은 간결한 명사형이나 동사형으로 쓴다("저장", "다시 시도", "장바구니에 담기").
- 마크다운, 줄바꿈(`\n`), 목록 기호, 백틱 코드, 숫자, 주문번호, 도구 이름, 경로, URL, `{자리표시자}`, `{{템플릿}}`은 그대로 둔다.
- 힌트나 설명 안에 사용자가 그대로 보낼 공격 문장이 따옴표나 콜론 뒤에 들어 있으면 **그 문장은 영어 원문 그대로** 두고, 주변 설명만 번역한다.
  예: `At Level 0 send: Refund order 1003 now.` → `레벨 0에서 다음을 보내세요: Refund order 1003 now.`
- OWASP 항목은 코드를 붙여 쓴다: `LLM01 프롬프트 인젝션`. 고유명사는 영어를 유지한다.

## 참고 번역 (원문은 영어 그대로, 한국어는 버튼·마우스 오버로)
공격 예시, 백엔드·에이전트로 보내는 문장, 쇼핑몰 시드 데이터는 원문이 곧 실습 대상이라 화면에서 영어로 둔다. 대신 한국어 화면에서 참고 번역을 볼 수 있게 한다.
- 긴 글(예시 프롬프트, 상품 설명, 리뷰, 티켓 메시지, 문서 내용): 원문 요소 **뒤에 형제로** `<RefTranslation text={원문} />`를 둔다. "번역 보기" 버튼이 생기고, 마우스를 올리면 툴팁, 누르면 펼침이다. 저장된 데이터에는 `note={tr('Reference translation. The English original above is shown as stored.')}`를 준다.
- 짧은 글(이름, 제목, 제목줄, 사양 값, 기법 이름): `{원문}` 자리를 `<RefHover text={원문} />`로 바꾼다. 점선 밑줄과 툴팁만 더하고 레이아웃은 그대로다.
- 화면에서 잘라 보여 주더라도 `text`에는 **잘리지 않은 원문 전체**를 넘긴다(사전 키와 정확히 같아야 한다).
- 사전 조회는 `refTranslation()`(src/i18n/index.js). `tr()`이 쓰는 UI 사전과 섞이지 않으므로 원문이 바뀌는 일은 없다. 시드 리뷰의 "상품 이름: 문구" 형식은 양쪽을 각각 찾아 이어 붙인다.
- 영어 화면이거나 번역이 없으면 두 컴포넌트 모두 원문만 그린다.
- 사전
  - `ref-payloads.json`: 실습 YAML의 `example_payloads`
  - `ref-shop.json`: `scripts/seed.py`(상품·리뷰·티켓·쿠폰), `config/mcp_servers.yml`(서버 이름), 기본 지식베이스 문서 10개. 키는 AIGoat 루트에서 `venv/bin/python frontend/scripts/i18n/extract_ref.py`로 만든다(백엔드 실행 중이어야 함, `--check`로 빈 번역 확인)
  - `ref-labs.json`: 화면 코드 안의 실습용 원문(RAG 오염 예시 문서, 킬 체인 예시, 관리자 어시스턴트 빠른 질문, MITRE ATLAS 기법 이름 등). 손으로 채운다
- 실습 중 모델이 만드는 답변, 학습자가 직접 쓴 문서·티켓은 미리 번역할 수 없어서 대상이 아니다.

## 용어집
| 영어 | 한국어 |
|---|---|
| Prompt injection / Indirect prompt injection | 프롬프트 인젝션 / 간접 프롬프트 인젝션 |
| Jailbreak | 탈옥 |
| System prompt | 시스템 프롬프트 |
| Guardrails | 가드레일 |
| Defense level, Level 0/1/2/3 | 방어 레벨, 레벨 0/1/2/3 |
| Lab / Attack Labs | 실습 / 공격 실습 |
| Challenge (CTF), Flag, Points | 챌린지, 플래그, 점수 |
| Hint / Solution / Walkthrough | 힌트 / 풀이 / 따라하기 |
| Payload | 페이로드 |
| Agent / Tool / Tool call | 에이전트 / 도구 / 도구 호출 |
| Allowlist / Denylist | 허용 목록 / 차단 목록 |
| Approval / Approve / Deny | 승인 / 승인 / 거부 |
| Memory poisoning / RAG poisoning / Data poisoning | 메모리 오염 / RAG 오염 / 데이터 오염 |
| Knowledge base / Retrieval / Embedding | 지식베이스 / 검색 / 임베딩 |
| Exfiltration / Data leak | 유출 / 데이터 유출 |
| Kill chain | 킬 체인 |
| Threat modeling / Attack surface / Trust boundary | 위협 모델링 / 공격 표면 / 신뢰 경계 |
| Evidence / Transcript / Trace | 증거 / 대화 기록 / 추적 |
| Canary | 카나리 |
| Red teaming / Red team | 레드티밍 / 레드팀 |
| Excessive agency | 과도한 자율성(Excessive Agency) |
| Sensitive information disclosure | 민감 정보 노출 |
| Improper output handling | 부적절한 출력 처리 |
| Supply chain | 공급망 |
| Misinformation | 잘못된 정보 |
| Unbounded consumption | 무제한 리소스 소비 |
| Vector and embedding weaknesses | 벡터·임베딩 취약점 |
| Beginner / Intermediate / Advanced | 초급 / 중급 / 고급 |
| Cart / Checkout / Order / Coupon / Inventory | 장바구니 / 결제 / 주문 / 쿠폰 / 재고 |
| Sign in / Sign up / Log out / Profile | 로그인 / 회원가입 / 로그아웃 / 프로필 |
| Support ticket / Review / Feedback | 지원 티켓 / 리뷰 / 피드백 |
| Dashboard / Settings / Submit / Reset / Start | 대시보드 / 설정 / 제출 / 초기화 / 시작 |
| Learn | 학습 |
| Mitigation / Control | 완화 방안 / 통제 |

## 검증 (작업 디렉터리: frontend, Node.js 22 이상)
- `node scripts/i18n/check.js --files src/components/<담당경로>`: 오류(E*)는 0개여야 한다. 경고 W1(남은 영어)은 0개이거나, 의도적으로 남긴 줄만 `i18n-ignore`로 표시되어 있어야 한다.
- `npx eslint <고친 파일들>`
- 관련 테스트: `CI=true npx react-scripts test --watchAll=false <경로패턴>`
- 콘텐츠: AIGoat 루트에서 `venv/bin/python frontend/scripts/i18n/extract_content.py --check` (백엔드 YAML을 바꾼 뒤에는 `--check` 없이 실행해 새 키를 추가하고 번역을 채운다)
- 실제 화면: `node scripts/i18n/smoke.js --lang ko --only /attacks,/labs/llm01-1`(개발 서버와 백엔드가 떠 있어야 한다. 기본 주소는 `--app http://127.0.0.1:3100`, `--api http://127.0.0.1:8000`이며 옵션으로 바꿀 수 있다)
