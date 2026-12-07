"""Each agent's chat with you, kept so it is there when you come back: one JSON file per agent under data_dir("chats")."""

import json

from voxwell.features.agents import store
from voxwell.paths import child_path, data_dir

MAX_MESSAGES = 200
MAX_TEXT = 4000
# What a message keeps besides its role and text: how a reply was given, and whether you spoke over it.
EXTRAS = ("mood", "language", "warning", "interrupted")


def _path(agent_id: str):
    """The agent's file. KeyError for an unknown agent."""
    store.get(agent_id)
    return child_path(data_dir("chats"), f"{agent_id}.json")


def get(agent_id: str) -> dict:
    """The agent's chat; no messages if you haven't talked."""
    path = _path(agent_id)
    if not path.exists():
        return {"messages": []}
    return json.loads(path.read_text(encoding="utf-8"))


def save(agent_id: str, messages: list[dict]) -> dict:
    """Replaces the agent's chat (the newest MAX_MESSAGES). Each message is {"role": "user" or "assistant", "content": ...}."""
    kept = []
    for m in messages[-MAX_MESSAGES:]:
        role, content = m.get("role"), str(m.get("content", "")).strip()
        if role not in ("user", "assistant") or not content:
            raise ValueError("Each message needs to be yours or the agent's, with some text.")
        extras = {k: m[k] for k in EXTRAS if isinstance(m.get(k), (str, bool)) and m[k] not in ("", False)}
        kept.append({"role": role, "content": content[:MAX_TEXT], **extras})
    chat = {"messages": kept}
    _path(agent_id).write_text(json.dumps(chat, ensure_ascii=False), encoding="utf-8")
    return chat


def delete(agent_id: str) -> None:
    """Removes the agent's chat, if it has one (call before deleting the agent)."""
    _path(agent_id).unlink(missing_ok=True)
