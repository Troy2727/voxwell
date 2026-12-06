import { useEffect, useState } from 'react';
import { Bot, Pencil, Plus, Search, Wrench } from 'lucide-react';
import { api, listVoices, type Voice } from '@/api';
import { EmptyState, ErrorAlert, message, Page as PageLayout, Section } from '@/components/page';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import AgentAvatar, { agentPhoto, PHOTO_COUNT } from './AgentAvatar';
import AgentEditor from './AgentEditor';
import AgentsTalk from './AgentsTalk';
import Conversation from './Conversation';
import type { Agent, AgentStatus } from './types';

export default function Page() {
  const [status, setStatus] = useState<AgentStatus | null>(null);
  const [agents, setAgents] = useState<Agent[] | null>(null);
  const [voices, setVoices] = useState<Voice[] | null>(null);
  const [loadError, setLoadError] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [editing, setEditing] = useState<'new' | string | null>(null);
  const [query, setQuery] = useState('');
  // The agent whose "Talk with another agent" screen is open; opening another agent shows its chat again.
  const [talkingFrom, setTalkingFrom] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api<AgentStatus>('/api/agents/status'), api<Agent[]>('/api/agents/agents')])
      .then(([s, list]) => {
        setStatus(s);
        setAgents(list);
        setSelected(list[0]?.id ?? null);
      })
      .catch((e) => setLoadError(message(e)));
    listVoices().then(setVoices).catch(() => setVoices([]));
  }, []);

  const current = agents?.find((a) => a.id === selected) ?? null;
  const edited = agents?.find((a) => a.id === editing) ?? null; // null for a new agent
  const needle = query.trim().toLowerCase();
  const shown = (agents ?? []).filter((a) => !needle || a.name.toLowerCase().includes(needle));
  // The photo the agent picked, or one by its place in the whole list (not the search results), so it keeps its face while you search.
  const photoNumber = (a: Agent) => ((a.photo ?? -1) >= 0 ? a.photo! : Math.max(0, (agents ?? []).indexOf(a)) % PHOTO_COUNT);
  const photoOf = (id: string) => {
    const a = (agents ?? []).find((x) => x.id === id);
    return agentPhoto(a ? photoNumber(a) : 0);
  };
  const voiceName = (id: string) => voices?.find((v) => v.id === id)?.name ?? 'Default voice';
  const languageName = (code: string) => new Intl.DisplayNames(['en'], { type: 'language' }).of(code) ?? code;
  const saved = (agent: Agent) => {
    setAgents((list) => [...(list ?? []).filter((a) => a.id !== agent.id), agent].sort((a, b) => a.name.localeCompare(b.name)));
    setSelected(agent.id);
    setEditing(null);
  };
  const deleted = (id: string) => {
    const rest = (agents ?? []).filter((a) => a.id !== id);
    setAgents(rest);
    setSelected(rest[0]?.id ?? null);
    setEditing(null);
  };

  return (
    <PageLayout
      wide
      title="Voice agents"
      description="Talk with a local AI model that answers in a saved voice and can use a few safe tools."
      actions={
        status && (
          <Button onClick={() => setEditing('new')} disabled={editing !== null}>
            <Plus /> New agent
          </Button>
        )
      }
    >
      {loadError && <ErrorAlert message={`Could not load the agents: ${loadError}`} />}
      {!loadError && (!status || !agents) && <Skeleton className="h-40 w-full" />}
      {status && agents && (
        agents.length === 0 && editing === null ? (
          <Section title="Agents">
            <EmptyState icon={Bot} title="No agents yet">
              Create one: give it a name, instructions, a voice and the tools it may use.
            </EmptyState>
          </Section>
        ) : (
          // Messenger layout: agents on the left, the conversation (or the editor) on the right.
          <div className="bg-card/40 grid grid-cols-1 md:h-[calc(100dvh-12rem)] md:min-h-[520px] grid-rows-[auto_1fr] overflow-hidden rounded-2xl border shadow-xl shadow-black/20 md:grid-cols-[300px_1fr] md:grid-rows-1">
            <nav aria-label="Agents" className="bg-sidebar flex min-h-0 flex-col border-b md:border-r md:border-b-0">
              <div className="p-3">
                <label className="bg-background/60 text-muted-foreground focus-within:ring-ring/50 flex h-9 items-center gap-2 rounded-xl border px-3 transition focus-within:ring-2">
                  <Search className="size-4 shrink-0" aria-hidden />
                  <span className="sr-only">Search agents</span>
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search…"
                    className="text-foreground placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-sm focus:outline-none"
                  />
                </label>
              </div>
              <ul className="flex max-h-44 min-h-0 flex-col gap-0.5 overflow-y-auto px-2 pb-3 md:max-h-none md:flex-1">
                {shown.map((a) => {
                  const on = a.id === selected && editing === null;
                  return (
                    <li key={a.id} className="group/row relative">
                      <button
                        type="button"
                        aria-label={a.name}
                        aria-current={on || undefined}
                        onClick={() => setSelected(a.id)}
                        disabled={editing !== null}
                        className={cn(
                          'relative flex w-full items-center gap-3 rounded-xl py-2.5 pr-10 pl-3 text-left transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none disabled:opacity-60',
                          on ? 'from-cta-from/25 via-cta-via/10 ring-primary/25 bg-linear-90 to-transparent ring-1 ring-inset' : 'hover:bg-primary/10',
                        )}
                      >
                        <AgentAvatar photo={photoOf(a.id)} className={on ?'ring-cta-to shadow-cta-from/40 shadow-lg' : 'group-hover/row:ring-primary/50'} />
                        <span className="min-w-0 flex-1">
                          <span className={cn('block truncate text-[15px] leading-5', on ? 'font-semibold' : 'font-medium')}>{a.name}</span>
                          <span aria-hidden className="text-muted-foreground mt-0.5 flex items-center gap-1.5 text-xs">
                            <span className="truncate">
                              {voiceName(a.voice)} · {languageName(a.language)}
                            </span>
                            {a.tools.length > 0 && (
                              <span className="flex shrink-0 items-center gap-0.5">
                                <Wrench className="size-3" />
                                {a.tools.length}
                              </span>
                            )}
                          </span>
                        </span>
                      </button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground hover:text-primary absolute top-1/2 right-1.5 size-8 -translate-y-1/2 opacity-60 group-hover/row:opacity-100 focus-visible:opacity-100"
                        aria-label={`Edit ${a.name}`}
                        onClick={() => setEditing(a.id)}
                        disabled={editing !== null}
                      >
                        <Pencil />
                      </Button>
                    </li>
                  );
                })}
                {shown.length === 0 && <li className="text-muted-foreground px-3 py-2 text-sm">No agents match.</li>}
              </ul>
            </nav>
            <div className="flex min-h-0 min-w-0 flex-col">
              {editing !== null ? (
                <div className="min-h-0 flex-1 overflow-y-auto p-4 md:p-6">
                  <AgentEditor
                    key={editing}
                    agent={edited}
                    photo={edited ? photoNumber(edited) : agents.length % PHOTO_COUNT}
                    status={status}
                    voices={voices}
                    onSaved={saved}
                    onDeleted={deleted}
                    onCancel={() => setEditing(null)}
                  />
                </div>
              ) : (
                current &&
                (talkingFrom === current.id ? (
                  <AgentsTalk
                    key={current.id}
                    a={current}
                    others={agents.filter((a) => a.id !== current.id)}
                    photoOf={photoOf}
                    onClose={() => setTalkingFrom(null)}
                  />
                ) : (
                  <Conversation
                    key={current.id}
                    agent={current}
                    voice={voiceName(current.voice)}
                    photo={photoOf(current.id)}
                    onTalkWith={agents.length > 1 ? () => setTalkingFrom(current.id) : undefined}
                  />
                ))
              )}
            </div>
          </div>
        )
      )}
    </PageLayout>
  );
}
