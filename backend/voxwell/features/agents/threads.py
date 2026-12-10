"""Discuss: saved threads where you and your agents talk, one JSON file per thread under data_dir("threads").

A thread has a title, the agents in it and its messages. Each message's author is "you" or one of
the thread's agents. An agent replies to the whole thread: its own messages are its side of the
chat, and everyone else's are what it heard, each with the speaker's name in front.
"""

import json
import logging
import re
import uuid
from datetime import UTC, datetime

from voxwell.features.agents import conversation, store
from voxwell.paths import child_path, data_dir

log = logging.getLogger(__name__)

_ID = re.compile(r"^[0-9a-f]{12}$")
YOU = "you"
MAX_TITLE = 200
MAX_AGENTS = 6
MAX_TEXT = 4000
MAX_MESSAGES = 500  # older messages are dropped past this
MAX_SUGGESTIONS = 3
MAX_SUGGESTION = 80  # characters; a longer line is not a quick reply
SUGGESTION_CONTEXT = 8  # newest messages the model reads to suggest replies
GENERIC_SUGGESTIONS = ["Tell me more", "Say it more simply"]


def _now() -> str:
    return datetime.now(UTC).isoformat(timespec="seconds")


def _path(thread_id: str):
    if not _ID.match(thread_id):
        raise KeyError(thread_id)
    return child_path(data_dir("threads"), f"{thread_id}.json")


def _write(thread: dict) -> dict:
    _path(thread["id"]).write_text(json.dumps(thread, ensure_ascii=False), encoding="utf-8")
    return thread


def get(thread_id: str) -> dict:
    """KeyError if unknown or malformed."""
    path = _path(thread_id)
    if not path.exists():
        raise KeyError(thread_id)
    return json.loads(path.read_text(encoding="utf-8"))


def summary(thread: dict) -> dict:
    """A thread for the list: no messages, just the newest one and when it was said."""
    last = thread["messages"][-1] if thread["messages"] else None
    return {
        "id": thread["id"],
        "title": thread["title"],
        "agents": thread["agents"],
        "created_at": thread["created_at"],
        "last_at": last["at"] if last else thread["created_at"],
        "last": last,
    }


def list_threads() -> list[dict]:
    """Every thread, the latest activity first."""
    threads = [summary(json.loads(p.read_text(encoding="utf-8"))) for p in data_dir("threads").glob("*.json")]
    return sorted(threads, key=lambda t: t["last_at"], reverse=True)


def create(title: str, agents: list[str]) -> dict:
    """A new thread with these agents. ValueError for a bad title or agent list."""
    title = title.strip()
    if not title or len(title) > MAX_TITLE:
        raise ValueError(f"Give the thread a title of 1 to {MAX_TITLE} characters.")
    agents = list(dict.fromkeys(agents))
    if not 1 <= len(agents) <= MAX_AGENTS:
        raise ValueError(f"A thread has 1 to {MAX_AGENTS} agents.")
    for agent_id in agents:
        try:
            store.get(agent_id)
        except KeyError:
            raise ValueError(f"Unknown agent '{agent_id}'.")
    thread = {"id": uuid.uuid4().hex[:12], "title": title, "agents": agents, "created_at": _now(), "messages": []}
    return _write(thread)


def add(thread_id: str, author: str, text: str) -> dict:
    """Adds a message by "you" or one of the thread's agents; returns the message. KeyError, ValueError."""
    thread = get(thread_id)
    text = text.strip()
    if author != YOU and author not in thread["agents"]:
        raise ValueError("Only you and the thread's agents can write here.")
    if not text:
        raise ValueError("The message is empty.")
    message = {"id": uuid.uuid4().hex[:12], "author": author, "text": text[:MAX_TEXT], "at": _now()}
    thread["messages"] = (thread["messages"] + [message])[-MAX_MESSAGES:]
    _write(thread)
    return message


def parse_suggestions(text: str, others: list[str] = ()) -> list[str]:
    """The model's suggested replies, one per line, without numbering, quotes or a "You:" in front.

    A line that starts with another speaker's name ("Lucía: ...") is that speaker talking, not you: dropped.
    """
    text = re.sub(r"<think>.*?(</think>|$)", "", text, flags=re.S)
    someone_else = re.compile(rf"^(?:{'|'.join(re.escape(n) for n in others)})\s*:", re.I) if others else None
    lines = []
    for line in text.splitlines():
        line = re.sub(r"^\s*(?:[-*•]|\d+[.)])\s*", "", line).strip()
        if someone_else and someone_else.match(line):
            continue
        line = re.sub(r"^You\s*:\s*", "", line, flags=re.I).strip().strip('"“”\'').strip()
        if line and len(line) <= MAX_SUGGESTION and line.lower() not in (seen.lower() for seen in lines):
            lines.append(line)
    return lines


def echoes(line: str, said: str) -> bool:
    """The line mostly repeats what was just said: 80% or more of its words are in it."""
    words = re.findall(r"\w+", line.lower())
    heard = set(re.findall(r"\w+", said.lower()))
    return bool(words) and sum(w in heard for w in words) >= 0.8 * len(words)


def _suggest_with_model(thread: dict, names: dict[str, str]) -> str:
    recent = thread["messages"][-SUGGESTION_CONTEXT:]
    transcript = "\n".join(f"{'You' if m['author'] == YOU else names.get(m['author'], 'Someone')}: {m['text']}" for m in recent)
    # A small model tends to restate the agent's advice: say whose side the lines are on, and show an example.
    return conversation._chat(
        [
            {
                "role": "system",
                "content": "You write quick replies for a chat app. Suggest 3 short things the user, called You, could say next "
                "to keep the chat going: a follow-up question, a reaction or a request. Write from You's side, to the others; "
                "never repeat or rephrase what they said. Each under 10 words, one per line, with no numbering, quotes or "
                "names in front, in the language You writes in.\n\n"
                "Example. If Maya explained how to order a coffee, good lines are:\n"
                "How do I say that in Spanish?\nWhat if they don't understand me?\nCan we practice it now?",
            },
            {"role": "user", "content": f'The chat, about "{thread["title"]}":\n{transcript}\n\nThree short things You could say next:'},
        ]
    )


def suggestions(thread_id: str) -> dict:
    """Up to 3 short replies you could send after the newest message, when an agent wrote it.

    The model writes them; in a group thread the last one asks another agent ("@Lucía, what do you
    think?"), so they can talk among themselves. Generic lines fill in when the model gives too few.
    They are saved with the thread for the message they follow: {"after": message id, "suggestions"}.
    """
    thread = get(thread_id)
    last = thread["messages"][-1] if thread["messages"] else None
    if not last or last["author"] == YOU:
        return {"after": last["id"] if last else None, "suggestions": []}
    saved = thread.get("suggestions")
    if saved and saved["after"] == last["id"]:
        return saved
    names = {a.id: a.name for a in store.list_agents()}
    others = [names[a] for a in thread["agents"] if a != last["author"] and a in names]
    asks = [f"@{others[0]}, what do you think?"] if others else []
    try:
        written = parse_suggestions(_suggest_with_model(thread, names), [names[a] for a in thread["agents"] if a in names])
        written = [w for w in written if not echoes(w, last["text"])]
    except Exception:
        log.exception("Could not suggest replies in a Discuss thread")
        written = []
    lines = (written + [g for g in GENERIC_SUGGESTIONS if g.lower() not in (w.lower() for w in written)])[: MAX_SUGGESTIONS - len(asks)]
    out = {"after": last["id"], "suggestions": lines + asks}
    thread = get(thread_id)  # read again: a message may have arrived while the model wrote
    thread["suggestions"] = out
    _write(thread)
    return out


def delete(thread_id: str) -> None:
    get(thread_id)
    _path(thread_id).unlink()


def history_for(thread: dict, agent_id: str) -> tuple[list[dict], str]:
    """The thread as `agent_id` sees it: (earlier messages, the newest one to answer)."""
    names = {a.id: a.name for a in store.list_agents()}
    lines = []
    for m in thread["messages"]:
        if m["author"] == agent_id:
            lines.append({"role": "assistant", "content": m["text"]})
        else:
            who = "You" if m["author"] == YOU else names.get(m["author"], "Someone")
            lines.append({"role": "user", "content": f"{who}: {m['text']}"})
    if not lines or lines[-1]["role"] == "assistant":
        # Its own message is the newest (or there is none): it goes on from there.
        return conversation.clean_history(lines), "Go on with the conversation. Say only your next message."
    return conversation.clean_history(lines[:-1]), lines[-1]["content"]


def own_part(reply: str, name: str, others: list[str]) -> str:
    """The reply without a name in front, cut where the model starts writing for someone else.

    The thread reaches the model as "Name: text" lines, so a small model may start with a name
    ("Maya: ..." or "Lucía: ...") or go on with the whole script ("You: ..."); only the agent's
    own first message is kept.
    """
    speakers = "|".join(re.escape(n) for n in ["You", *others])
    text = re.sub(rf"^\s*(?:{re.escape(name)}|{speakers})\s*:\s*", "", reply)
    return re.split(rf"\n\s*(?:{speakers})\s*:", text, maxsplit=1)[0].strip() or reply.strip()


def reply(thread_id: str, agent_id: str, speak: bool = False) -> dict:
    """`agent_id` answers the thread; its message is saved. Returns {"message", and "audio" when spoken}."""
    thread = get(thread_id)
    if agent_id not in thread["agents"]:
        raise ValueError("That agent is not in this thread.")
    agent = store.get(agent_id)
    others = [a.name for a in store.list_agents() if a.id in thread["agents"] and a.id != agent_id]
    history, message = history_for(thread, agent_id)
    if others:
        message = (
            f"(A group chat about \"{thread['title']}\" with you and {', '.join(others)}. You are {agent.name}: "
            f"write only your own next message, with no name in front.)\n{message}"
        )
    text = own_part(conversation.respond(agent, history, message)["reply"], agent.name, others)
    out = {"message": add(thread_id, agent_id, text)}
    if speak:  # only what is kept is spoken; a failed synthesis keeps the message
        try:
            out["audio"] = conversation.speak(agent, text)
        except Exception:
            log.exception("Could not speak a Discuss reply")
            out["warning"] = conversation.SPEAK_WARNING
    return out
