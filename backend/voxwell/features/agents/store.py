"""Saved agents: one JSON file per agent under data_dir("agents")."""

import json
import re
import uuid
from dataclasses import asdict, dataclass, field, fields

from voxwell import voices
from voxwell.features.agents.tools import TOOLS
from voxwell.features.voice_cloning.engine import LANGUAGES
from voxwell.paths import child_path, data_dir

_ID = re.compile(r"^[0-9a-f]{12}$")
MAX_NAME = 80
MAX_PROMPT = 4000
PHOTOS = 6  # the app's agent photos (app/src/features/agents/AgentAvatar.tsx)


class AgentError(ValueError):
    """Invalid agent settings; the message is for the user."""


@dataclass
class Agent:
    id: str
    name: str
    system_prompt: str
    voice: str = ""  # a saved voice id; "" for the default voice
    language: str = "en"  # what it listens and speaks in
    tools: list[str] = field(default_factory=list)
    follow_languages: list[str] = field(default_factory=list)  # other languages it may answer in
    mood_match: bool = False  # spoken delivery follows how the user sounds (see mood)
    photo: int = -1  # which of the app's photos it shows (0 to PHOTOS - 1); -1: one by its place in the list


def _path(agent_id: str):
    if not _ID.match(agent_id):
        raise KeyError(agent_id)
    return child_path(data_dir("agents"), f"{agent_id}.json")


def validate(
    name: str, system_prompt: str, voice: str, language: str, tools: list[str], follow_languages: list[str] = ()
) -> None:
    if not name.strip() or len(name) > MAX_NAME:
        raise AgentError(f"Give the agent a name of 1 to {MAX_NAME} characters.")
    if len(system_prompt) > MAX_PROMPT:
        raise AgentError(f"The instructions are too long ({MAX_PROMPT} characters max).")
    if language not in LANGUAGES:
        raise AgentError(f"Unsupported language '{language}'.")
    for code in follow_languages:
        if code not in LANGUAGES:
            raise AgentError(f"Unsupported language '{code}'.")
    if voice:
        try:
            voices.voice_audio_path(voice)
        except KeyError:
            raise AgentError(f"Unknown voice '{voice}'.")
    unknown = [t for t in tools if t not in TOOLS]
    if unknown:
        raise AgentError(f"Unknown tool '{unknown[0]}'. Tools: {', '.join(TOOLS)}.")


def save(agent: Agent) -> Agent:
    agent.name = agent.name.strip()
    validate(agent.name, agent.system_prompt, agent.voice, agent.language, agent.tools, agent.follow_languages)
    if not -1 <= agent.photo < PHOTOS:
        raise AgentError(f"Pick one of the {PHOTOS} photos.")
    agent.tools = [t for t in TOOLS if t in agent.tools]  # allowlist order, no duplicates
    agent.follow_languages = sorted(set(agent.follow_languages) - {agent.language})
    _path(agent.id).write_text(json.dumps(asdict(agent)), encoding="utf-8")
    return agent


def create(**settings) -> Agent:
    return save(Agent(id=uuid.uuid4().hex[:12], **settings))


def _load(path) -> Agent:
    """An agent file; keys this version doesn't know are ignored and missing ones get their defaults."""
    known = {f.name for f in fields(Agent)}
    return Agent(**{k: v for k, v in json.loads(path.read_text(encoding="utf-8")).items() if k in known})


def get(agent_id: str) -> Agent:
    """KeyError if unknown or malformed."""
    path = _path(agent_id)
    if not path.exists():
        raise KeyError(agent_id)
    return _load(path)


def list_agents() -> list[Agent]:
    agents = [_load(p) for p in data_dir("agents").glob("*.json")]
    return sorted(agents, key=lambda a: a.name.lower())


def delete(agent_id: str) -> None:
    path = _path(agent_id)
    if not path.exists():
        raise KeyError(agent_id)
    path.unlink()
