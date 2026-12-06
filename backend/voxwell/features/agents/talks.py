"""Saved talks between two agents: the latest one per pair, one JSON file under data_dir("talks")."""

import json

from voxwell.features.agents import store
from voxwell.paths import child_path, data_dir

MAX_LINES = 40
MAX_TEXT = 2000
MAX_TOPIC = 200


def _path(a: str, b: str):
    """The pair's file, the same whichever agent opened the talk. KeyError for an unknown agent."""
    for agent_id in (a, b):
        store.get(agent_id)
    if a == b:
        raise KeyError(a)
    first, second = sorted((a, b))
    return child_path(data_dir("talks"), f"{first}-{second}.json")


def get(a: str, b: str) -> dict:
    """The pair's last talk; no lines if they haven't talked."""
    path = _path(a, b)
    if not path.exists():
        return {"topic": "", "lines": []}
    return json.loads(path.read_text(encoding="utf-8"))


def save(a: str, b: str, topic: str, lines: list[dict]) -> dict:
    """Replaces the pair's talk. Each line is {"agent": one of the two ids, "text": what it said}."""
    if len(lines) > MAX_LINES:
        raise ValueError(f"A talk keeps at most {MAX_LINES} lines.")
    kept = []
    for line in lines:
        agent, text = line.get("agent"), str(line.get("text", "")).strip()
        if agent not in (a, b) or not text:
            raise ValueError("Each line needs one of the two agents and some text.")
        kept.append({"agent": agent, "text": text[:MAX_TEXT]})
    talk = {"topic": topic.strip()[:MAX_TOPIC], "lines": kept}
    _path(a, b).write_text(json.dumps(talk, ensure_ascii=False), encoding="utf-8")
    return talk
