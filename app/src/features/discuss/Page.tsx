import { useCallback, useEffect, useState } from 'react';
import { MessageCircle, Plus, Search } from 'lucide-react';
import { api, sendJson } from '@/api';
import { EmptyState, ErrorAlert, message, Page as PageLayout, Section } from '@/components/page';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import AgentAvatar, { agentPhoto, PHOTO_COUNT } from '../agents/AgentAvatar';
import type { Agent } from '../agents/types';
import ThreadView from './ThreadView';
import { shortAgo, type Thread, type ThreadSummary, YOU } from './types';

/** Discuss: threads where you and your voice agents talk, in a messenger layout like Analytica's Discuss. */
export default function Page() {
  const [agents, setAgents] = useState<Agent[] | null>(null);
  const [threads, setThreads] = useState<ThreadSummary[] | null>(null);
  const [loadError, setLoadError] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [query, setQuery] = useState('');
  // The agent a new thread starts with, when it was opened from that agent's face; null: the first two.
  const [starter, setStarter] = useState<string | null>(null);

  const refresh = useCallback(() => api<ThreadSummary[]>('/api/agents/threads').then(setThreads), []);
  useEffect(() => {
    Promise.all([api<Agent[]>('/api/agents/agents'), api<ThreadSummary[]>('/api/agents/threads')])
      .then(([a, t]) => {
        setAgents(a);
        setThreads(t);
        // Phones open on the list; wider screens show the latest thread beside it.
        if (window.matchMedia('(min-width: 768px)').matches) setSelected(t[0]?.id ?? null);
      })
      .catch((e) => setLoadError(message(e)));
  }, []);

  // The same face as on the Voice agents page: the agent's picked photo, or one by its place in the list.
  const photoOf = (id: string) => {
    const list = agents ?? [];
    const a = list.find((x) => x.id === id);
    return agentPhoto(a ? ((a.photo ?? -1) >= 0 ? a.photo! : Math.max(0, list.indexOf(a)) % PHOTO_COUNT) : 0);
  };
  const nameOf = (id: string) => (id === YOU ? 'You' : (agents?.find((a) => a.id === id)?.name ?? 'Agent'));
  const needle = query.trim().toLowerCase();
  const shown = (threads ?? []).filter((t) => !needle || t.title.toLowerCase().includes(needle));
  const open = selected !== null || creating; // phones show the thread (or the new-thread form) instead of the list

  /** The agent's latest thread (the list is newest first), or a new thread with it picked. */
  const openAgent = (id: string) => {
    const latest = (threads ?? []).find((t) => t.agents.includes(id));
    setCreating(!latest);
    setStarter(id);
    setSelected(latest?.id ?? null);
  };

  const created = (t: Thread) => {
    setCreating(false);
    setSelected(t.id);
    void refresh();
  };

  return (
    <PageLayout
      wide
      title="Discuss"
      description="Threads where you and your voice agents talk it over. They answer in turn and hear each other."
      actions={
        agents && agents.length > 0 && (
          <Button
            onClick={() => {
              setStarter(null);
              setCreating(true);
            }}
            disabled={creating && starter === null}
          >
            <Plus /> New thread
          </Button>
        )
      }
    >
      {loadError && <ErrorAlert message={`Could not load the threads: ${loadError}`} />}
      {!loadError && (!agents || !threads) && <Skeleton className="h-40 w-full" />}
      {agents && threads && (
        agents.length === 0 ? (
          <Section title="Threads">
            <EmptyState icon={MessageCircle} title="No agents to talk with yet">
              Create one in Voice agents first; then start a thread with it here.
            </EmptyState>
          </Section>
        ) : (
          <div className="bg-card/40 grid h-[calc(100dvh-12rem)] min-h-[460px] grid-cols-1 overflow-hidden rounded-2xl border shadow-xl shadow-black/20 md:min-h-[520px] md:grid-cols-[320px_1fr]">
            <nav aria-label="Threads" className={cn('bg-sidebar min-h-0 flex-col md:flex md:border-r', open ? 'hidden' : 'flex')}>
              <div className="p-3">
                <label className="bg-background/60 text-muted-foreground focus-within:ring-ring/50 flex h-9 items-center gap-2 rounded-xl border px-3 transition focus-within:ring-2">
                  <Search className="size-4 shrink-0" aria-hidden />
                  <span className="sr-only">Search threads</span>
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search…"
                    className="text-foreground placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-sm focus:outline-none"
                  />
                </label>
              </div>
              {/* All your agents, like a messenger's contacts row: tap one to open its latest thread, or start one. */}
              <ul aria-label="Agents" className="flex shrink-0 gap-1 overflow-x-auto border-b px-2 pb-3">
                {agents.map((a) => (
                  <li key={a.id}>
                    <button
                      type="button"
                      data-testid="agent-face"
                      onClick={() => openAgent(a.id)}
                      className="hover:bg-primary/10 focus-visible:ring-ring/60 flex w-[4.25rem] flex-col items-center gap-1 rounded-xl px-1 py-1.5 transition-colors focus-visible:ring-2 focus-visible:outline-none"
                    >
                      <AgentAvatar photo={photoOf(a.id)} className="size-11" />
                      <span className="w-full truncate text-center text-xs">{a.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="text-muted-foreground px-5 pt-3 pb-1 text-[11px] font-semibold tracking-[0.12em] uppercase">Threads</p>
              <ul className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-2 pb-3">
                {shown.map((t) => {
                  const on = t.id === selected && !creating;
                  return (
                    <li key={t.id}>
                      <button
                        type="button"
                        data-testid="thread-row"
                        aria-current={on || undefined}
                        onClick={() => {
                          setCreating(false);
                          setSelected(t.id);
                        }}
                        className={cn(
                          'group/row flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none',
                          on ? 'from-cta-from/25 via-cta-via/10 ring-primary/25 bg-linear-90 to-transparent ring-1 ring-inset' : 'hover:bg-primary/10',
                        )}
                      >
                        {/* Everyone in the thread, side by side (up to three faces). */}
                        <span data-testid="thread-faces" className="flex shrink-0">
                          {t.agents.slice(0, 3).map((id, i) => (
                            <AgentAvatar
                              key={id}
                              photo={photoOf(id)}
                              className={cn('ring-sidebar size-9', i > 0 && '-ml-3', on ? 'ring-cta-to' : 'group-hover/row:ring-primary/50')}
                            />
                          ))}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-baseline gap-2">
                            <span className={cn('truncate text-[15px] leading-5', on ? 'font-semibold' : 'font-medium')}>{t.title}</span>
                            <time dateTime={t.last_at} className="text-muted-foreground ml-auto shrink-0 text-[11px] tabular-nums">
                              {shortAgo(t.last_at)}
                            </time>
                          </span>
                          <span className="text-muted-foreground mt-0.5 block truncate text-[13px]">
                            {t.last ? `${nameOf(t.last.author)}: ${t.last.text}` : t.agents.map(nameOf).join(', ')}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
                {threads.length === 0 && <li className="text-muted-foreground px-3 py-2 text-sm">No threads yet. Start one with New thread.</li>}
                {threads.length > 0 && shown.length === 0 && <li className="text-muted-foreground px-3 py-2 text-sm">No threads match.</li>}
              </ul>
            </nav>
            <div className={cn('min-h-0 min-w-0 flex-col md:flex', open ? 'flex' : 'hidden')}>
              {creating ? (
                <NewThread key={starter ?? ''} agents={agents} first={starter} photoOf={photoOf} onCreated={created} onCancel={() => setCreating(false)} />
              ) : selected ? (
                <ThreadView
                  key={selected}
                  threadId={selected}
                  agents={agents}
                  photoOf={photoOf}
                  onBack={() => setSelected(null)}
                  onChanged={() => void refresh()}
                  onDeleted={() => {
                    setSelected(null);
                    void refresh();
                  }}
                />
              ) : (
                <div className="m-auto p-6">
                  <EmptyState icon={MessageCircle} title="Pick a thread">
                    Or start a new one with your agents.
                  </EmptyState>
                </div>
              )}
            </div>
          </div>
        )
      )}
    </PageLayout>
  );
}

/** A new thread: its title and the agents in it. */
function NewThread({ agents, first, photoOf, onCreated, onCancel }: {
  agents: Agent[];
  /** Start with just this agent picked; null: the first two. */
  first: string | null;
  photoOf: (id: string) => string;
  onCreated: (t: Thread) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState('');
  const [picked, setPicked] = useState<string[]>(first ? [first] : agents.slice(0, 2).map((a) => a.id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const create = async () => {
    setSaving(true);
    setError('');
    try {
      // In the list's order, so the colors and faces follow it.
      onCreated(await sendJson<Thread>('/api/agents/threads', 'POST', { title: title.trim(), agents: agents.filter((a) => picked.includes(a.id)).map((a) => a.id) }));
    } catch (e) {
      setError(message(e));
      setSaving(false);
    }
  };

  return (
    <form
      aria-label="New thread"
      className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 md:p-6"
      onSubmit={(e) => {
        e.preventDefault();
        void create();
      }}
    >
      <h2 className="font-heading text-lg font-semibold">New thread</h2>
      <label className="flex flex-col gap-2 text-sm font-medium">
        What is it about?
        <Input value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Ordering dinner in Madrid" autoFocus />
      </label>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">Who's in it</legend>
        {agents.map((a) => (
          <label key={a.id} className="hover:bg-primary/10 flex items-center gap-3 rounded-xl px-2 py-1.5">
            <Checkbox
              checked={picked.includes(a.id)}
              onCheckedChange={(on) => setPicked((p) => (on ? [...p, a.id] : p.filter((x) => x !== a.id)))}
              aria-label={a.name}
            />
            <AgentAvatar photo={photoOf(a.id)} className="size-8" />
            <span className="text-[15px]">{a.name}</span>
          </label>
        ))}
      </fieldset>
      <ErrorAlert message={error} />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={!title.trim() || picked.length === 0 || saving}>
          <Plus /> Start thread
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
