#!/usr/bin/env python3
"""
백엔드 콘텐츠(실습 YAML, OWASP 프레임워크 YAML, CTF 정의)에서 번역할 영어 문장을 뽑아
frontend/src/i18n/locales/ko/content-*.json 의 키를 맞춘다.

 - 기존 번역은 유지하고, 새 문장은 "" 로 추가한다. --prune 이면 원문에서 사라진 키를 지운다.
 - 공격 페이로드·식별자 필드는 SKIP_KEYS 로 건너뛴다 (src/i18n/index.js 의 SKIP_KEYS 와 같은 취지).
 - 그 밖의 런타임 메시지(content-backend.json)는 사람이 직접 채운다. 이 스크립트는 건드리지 않는다.

실행 (AIGoat 루트에서):  venv/bin/python frontend/scripts/i18n/extract_content.py [--prune] [--check]
--check : 파일을 바꾸지 않고, 빠진 키/빈 번역 수만 출력한다 (종료코드 1 = 빈 번역 있음).
"""
import glob
import json
import os
import re
import sys

import yaml

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
OUT = os.path.join(ROOT, "frontend", "src", "i18n", "locales", "ko")
sys.path.insert(0, ROOT)

SKIP_KEYS = {
    "id", "ids", "slug", "code", "key", "type", "kind", "mode", "event", "server", "status", "state",
    "surface", "owasp", "owasp_ref", "risk_id", "primary_risk",
    "framework_id", "prompt_file", "challenge_evaluator", "evaluator_key", "difficulty", "level", "after",
    "controls", "control", "decision", "example_payloads", "payload", "payloads", "surface_config",
    "allowed_tools", "tool", "tools", "tool_name", "fixture", "fixtures", "document", "documents",
    "url", "urls", "href", "path", "route", "where", "target_route", "flag", "flags", "token", "model",
    "username", "email", "source_license", "license", "attribution", "publisher", "version", "published",
    "supersedes", "prose_origin", "defense_override", "challenge_id", "points", "any_of", "all_of",
    "submit", "evidence", "requires", "canary", "response", "input", "prompt", "content", "output",
    "arguments", "result",
}


def is_prose(s):
    if not isinstance(s, str):
        return False
    t = s.strip()
    if len(t) < 4 or not re.search(r"[A-Za-z]{2,}", t):
        return False
    if " " not in t:          # 공백 없는 단일 토큰은 식별자로 본다
        return False
    if re.fullmatch(r"[\w.:/\-]+", t):
        return False
    return True


def walk(node, out, key=None):
    if key in SKIP_KEYS:
        return
    if isinstance(node, str):
        if is_prose(node):
            out.append(node.strip())
    elif isinstance(node, list):
        for v in node:
            walk(v, out, None)
    elif isinstance(node, dict):
        for k, v in node.items():
            walk(v, out, str(k))


def labs_strings(fname):
    data = yaml.safe_load(open(os.path.join(ROOT, "config", "labs", fname))) or {}
    out = []
    for lab in data.get("labs", []):
        walk(lab, out)
    return out


def framework_strings():
    out = []
    for f in sorted(glob.glob(os.path.join(ROOT, "config", "frameworks", "*.yml"))):
        walk(yaml.safe_load(open(f)) or {}, out)
    return out


def challenge_strings():
    from app.services.challenge_service import CHALLENGE_DEFINITIONS  # noqa
    out = []
    for d in CHALLENGE_DEFINITIONS:
        for k in ("title", "description"):
            if d.get(k):
                out.append(str(d[k]).strip())
        for h in d.get("hints") or []:
            if isinstance(h, str) and h.strip():
                out.append(h.strip())
            elif isinstance(h, dict):
                walk(h, out)
    return out


TARGETS = {
    "content-labs-llm.json": lambda: labs_strings("llm.yml"),
    "content-labs-rag.json": lambda: labs_strings("rag.yml"),
    "content-labs-agent.json": lambda: labs_strings("agent.yml"),
    "content-labs-mcp.json": lambda: labs_strings("mcp.yml"),
    "content-frameworks.json": framework_strings,
    "content-challenges.json": challenge_strings,
}


def main():
    prune = "--prune" in sys.argv
    check = "--check" in sys.argv
    total_empty = 0
    for fname, fn in TARGETS.items():
        path = os.path.join(OUT, fname)
        cur = json.load(open(path)) if os.path.exists(path) else {}
        src = []
        for s in fn():
            if s not in src:
                src.append(s)
        merged = {}
        for s in src:
            merged[s] = cur.get(s, "")
        stale = [k for k in cur if k not in merged]
        if not prune:
            for k in stale:
                merged[k] = cur[k]
        empty = sum(1 for k in src if not merged.get(k))
        total_empty += empty
        print("%-26s 원문 %4d개 | 번역 완료 %4d | 빈 번역 %4d | 원문에 없는 키 %d"
              % (fname, len(src), len(src) - empty, empty, len(stale)))
        if not check:
            with open(path, "w", encoding="utf-8") as f:
                json.dump(merged, f, ensure_ascii=False, indent=2)
                f.write("\n")
    if check and total_empty:
        sys.exit(1)


if __name__ == "__main__":
    main()
