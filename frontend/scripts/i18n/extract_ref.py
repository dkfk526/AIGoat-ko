"""참고 번역(ref-shop.json) 키 추출.

쇼핑몰 시드 데이터는 공격 표면이라 화면에서 영어 원문 그대로 보여 준다. 대신 "번역 보기"/마우스 오버로
한국어 참고 번역을 볼 수 있게 이 사전을 쓴다 (src/i18n/I18N_GUIDE.md 참고).

원본:
 - scripts/seed.py     : 상품(이름·설명·상세 설명·사양 값), 리뷰 문구, 지원 티켓 제목·메시지, 쿠폰 이름·설명
 - config/mcp_servers.yml : MCP 서버 이름
 - 실행 중인 백엔드의 /api/knowledge-base/ : 기본 지식베이스 문서 10개 (app/api/rag.py 가 상품 데이터로 생성)
   학습자가 추가한 문서는 넣지 않는다 (rag.py 에 있는 제목만 고른다).

기존 번역은 유지하고 새 문장은 "" 로 추가한다. --prune 이면 원본에서 사라진 키를 지운다. --check 는 빈 번역 수만 보고한다.
실행 (AIGoat 루트에서, 백엔드 실행 중):  venv/bin/python frontend/scripts/i18n/extract_ref.py [--api http://127.0.0.1:8000] [--prune] [--check]
"""
from __future__ import annotations

import ast
import json
import re
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / "frontend/src/i18n/locales/ko/ref-shop.json"
# 고유명사·코드성 사양 값은 번역하지 않는다.
SPEC_SKIP = {"make", "model", "manufacturer"}
WORDS = re.compile(r"[A-Za-z]{2,}")


def wordy(s: str) -> bool:
    return isinstance(s, str) and len(WORDS.findall(s)) >= 1 and not s.startswith(("http://", "https://"))


def seed_strings() -> list[str]:
    tree = ast.parse((ROOT / "scripts/seed.py").read_text())
    consts = {}
    for n in tree.body:
        if isinstance(n, ast.Assign) and isinstance(n.targets[0], ast.Name):
            try:
                consts[n.targets[0].id] = ast.literal_eval(n.value)
            except Exception:
                pass
    out: list[str] = []
    for p in consts.get("PRODUCTS_DATA", []):
        out += [p["name"], p["description"], p["detailed_description"]]
        out += [v for k, v in p.get("specifications", {}).items() if k not in SPEC_SKIP and wordy(v)]
    for items in consts.get("REVIEW_TEMPLATES", {}).values():
        out += [c for _, c in items]
    for t in consts.get("SUPPORT_TICKET_FIXTURES", ()):
        out.append(t["subject"])
        out += [m for _, m in t["messages"]]
    # 쿠폰: Coupon(...) 호출의 name= / description= 문자열
    for call in ast.walk(tree):
        if isinstance(call, ast.Call) and getattr(call.func, "id", "") == "Coupon":
            for kw in call.keywords:
                if kw.arg in ("name", "description") and isinstance(kw.value, ast.Constant):
                    out.append(kw.value.value)
    return out


def mcp_strings() -> list[str]:
    txt = (ROOT / "config/mcp_servers.yml").read_text()
    return re.findall(r"^\s*name:\s*(.+?)\s*$", txt, re.M)


def kb_strings(api: str) -> list[str]:
    titles = re.findall(r'^\s*"title": "([^"]+)",', (ROOT / "app/api/rag.py").read_text(), re.M)
    with urllib.request.urlopen(f"{api}/api/auth/demo-users/", timeout=10) as r:
        users = json.load(r)["users"]
    tok = next(u["demo_token"] for u in users if u["username"] == "admin")
    req = urllib.request.Request(f"{api}/api/knowledge-base/", headers={"Authorization": f"Bearer {tok}"})
    with urllib.request.urlopen(req, timeout=10) as r:
        docs = json.load(r)["documents"]
    out = []
    for d in docs:
        if d.get("title") in titles:
            out += [d["title"], d["content"]]
    return out


def main() -> int:
    args = sys.argv[1:]
    api = args[args.index("--api") + 1] if "--api" in args else "http://127.0.0.1:8000"
    keys: list[str] = []
    for s in seed_strings() + mcp_strings() + kb_strings(api):
        s = s.strip()
        if s and wordy(s) and s not in keys:
            keys.append(s)
    cur = json.loads(OUT.read_text()) if OUT.exists() else {}
    if "--check" in args:
        empty = [k for k in keys if not cur.get(k)]
        print(f"ref-shop: 키 {len(keys)} / 빈 번역 {len(empty)}")
        for k in empty[:20]:
            print("  -", k[:90])
        return 1 if empty else 0
    new = {k: cur.get(k, "") for k in keys}
    if "--prune" not in args:
        for k, v in cur.items():
            new.setdefault(k, v)
    OUT.write_text(json.dumps(new, ensure_ascii=False, indent=2) + "\n")
    print(f"ref-shop: 키 {len(new)} (새 문장 {sum(1 for k in keys if k not in cur)})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
