import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUp, MessagesSquare, Sparkles, Trash2 } from 'lucide-react';
import { api, sendJson } from '@/api';
import { ConfirmButton } from '@/components/confirm-button';
import { EmptyState, ErrorAlert, message } from '@/components/page';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import AgentAvatar from '../agents/AgentAvatar';
import type { Agent } from '../agents/types';
import { type Suggestions, type Thread, type ThreadMessage, YOU } from './types';

// Each agent's bubbles get their own color from Voxwell's palette, in the order they are in the thread
// (yours stay the solid orange-to-gold of the buttons): the logo's navy, then that same orange-to-gold, then
// a tint of the logo's orange, then a tint of its amber.
const AGENT_BUBBLES = [
  'bg-card ring-1 ring-inset ring-border',
  'from-cta-from via-cta-via to-cta-to text-cta-foreground shadow-cta-from/20 bg-linear-135 font-medium shadow-md',
  'bg-cta-from/15 ring-1 ring-inset ring-cta-from/35',
  'bg-highlight/10 ring-1 ring-inset ring-highlight/30',
];

const clock = (iso: string) => new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
const dayKey = (iso: string) => new Date(iso).toDateString();

/** "Today", "Yesterday", or "Thu, Dec 4" for the divider above each day's messages. */
function dayLabel(iso: string) {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (dayKey(iso) === new Date().toDateString()) return 'Today';
  if (dayKey(iso) === yesterday.toDateString()) return 'Yesterday';
  return new Date(iso).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

/** Messages in a row by the same author, on the same day, shown as one group under one name. */
function groupMessages(messages: ThreadMessage[]) {
  const groups: { author: string; at: string; messages: ThreadMessage[] }[] = [];
  for (const m of messages) {
    const last = groups.at(-1);
    if (last && last.author === m.author && dayKey(last.at) === dayKey(m.at)) last.messages.push(m);
    else groups.push({ author: m.author, at: m.at, messages: [m] });
  }
  return groups;
}

/** The agents named with @ in `text` (e.g. "@Maya"); none named: all of them, in the thread's order. */
export function whoAnswers(text: string, agents: Agent[]) {
  const named = agents.filter((a) => text.toLowerCase().includes(`@${a.name.toLowerCase()}`));
  return named.length ? named : agents;
}

/** One Discuss thread: the messages grouped by author with a divider per day, and the composer.
 *  After your message, the agents you @mention (or all of them) answer in turn, each hearing the others.
 *  Under an agent's newest message, suggested replies send in one tap. */
export default function ThreadView({ threadId, agents, photoOf, onBack, onChanged, onDeleted }: {
  threadId: string;
  /** Every saved agent; the thread's own are picked from these. */
  agents: Agent[];
  photoOf: (id: string) => string;
  onBack: () => void;
  /** A message was added: the list refreshes its order and previews. */
  onChanged: () => void;
  onDeleted: () => void;
}) {
  const [thread, setThread] = useState<Thread | null>(null);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState<Agent | null>(null);
  const [aloud, setAloud] = useState(false);
  const [error, setError] = useState('');
  const [suggested, setSuggested] = useState<Suggestions | null>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const left = useRef(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const url = `/api/agents/threads/${threadId}`;

  /** Asks for replies to suggest after the newest message. They are optional: a failure shows none. */
  const suggest = (threadUrl: string) =>
    sendJson<Suggestions>(`${threadUrl}/suggestions`, 'POST')
      .then((s) => !left.current && setSuggested(s))
      .catch(() => undefined);

  useEffect(() => {
    let current = true;
    setThread(null);
    setSuggested(null);
    api<Thread>(url)
      .then((t) => {
        if (!current) return;
        setThread(t);
        if (t.messages.length && t.messages.at(-1)?.author !== YOU) void suggest(url);
      })
      .catch((e) => current && setError(message(e)));
    return () => {
      current = false;
    };
  }, [url]);
  useEffect(() => {
    bottom.current?.parentElement?.scrollTo({ top: bottom.current.parentElement.scrollHeight }); // the list only, never the page
  }, [thread?.messages.length, typing, suggested]);
  // Leaving (another thread, another page) stops the replies and their sound.
  useEffect(() => {
    left.current = false; // set again after a remount (React's dev double mount)
    return () => {
      left.current = true;
      audio.current?.pause();
    };
  }, []);

  const members = (thread?.agents ?? []).map((id) => agents.find((a) => a.id === id)).filter((a): a is Agent => !!a);
  const nameOf = (author: string) => (author === YOU ? 'You' : (agents.find((a) => a.id === author)?.name ?? 'Agent'));
  const bubbleOf = (author: string) => AGENT_BUBBLES[Math.max(0, thread?.agents.indexOf(author) ?? 0) % AGENT_BUBBLES.length];
  const busy = typing !== null;

  const added = (m: ThreadMessage) => setThread((t) => (t ? { ...t, messages: [...t.messages, m] } : t));

  /** Plays a spoken reply and resolves when it ends (at once without sound). */
  const play = (base64: string | undefined) =>
    new Promise<void>((done) => {
      if (!base64 || left.current) return done();
      const el = new Audio(`data:audio/wav;base64,${base64}`);
      audio.current = el;
      el.onended = el.onerror = () => done();
      el.play().catch(() => done());
    });

  /** The agents answer one after another; each one's reply is in the thread before the next answers. */
  const answer = async (who: Agent[]) => {
    try {
      for (const agent of who) {
        if (left.current) break;
        setTyping(agent);
        const r = await sendJson<{ message: ThreadMessage; audio?: string }>(`${url}/reply`, 'POST', { agent: agent.id, speak: aloud });
        if (left.current) break;
        added(r.message);
        setTyping(null);
        await play(r.audio);
      }
      if (!left.current) void suggest(url);
    } catch (e) {
      setError(message(e));
    } finally {
      setTyping(null);
      onChanged();
    }
  };

  /** Sends the draft, or a suggested reply (the draft is kept then). */
  const send = async (suggestion?: string) => {
    const text = (suggestion ?? draft).trim();
    if (!text || busy) return;
    setError('');
    try {
      added(await sendJson<ThreadMessage>(`${url}/messages`, 'POST', { text }));
      if (suggestion === undefined) setDraft('');
    } catch (e) {
      setError(message(e));
      return;
    }
    await answer(whoAnswers(text, members));
  };

  const remove = async () => {
    try {
      await sendJson(url, 'DELETE');
      onDeleted();
    } catch (e) {
      setError(message(e));
    }
  };

  const groups = groupMessages(thread?.messages ?? []);
  const newest = thread?.messages.at(-1);
  const replies = !busy && newest && newest.author !== YOU && suggested?.after === newest.id ? suggested.suggestions : [];

  return (
    <section data-testid="thread-view" aria-label={thread?.title ?? 'Thread'} className="flex min-h-0 flex-1 flex-col">
      <header className="bg-sidebar/40 flex items-center gap-3 border-b px-4 py-3 md:px-6">
        <Button variant="ghost" size="icon" aria-label="Back to threads" onClick={onBack} className="-ml-1 @2xl:hidden">
          <ArrowLeft />
        </Button>
        <span className="hidden shrink-0 sm:flex">
          {members.slice(0, 4).map((a, i) => (
            <AgentAvatar key={a.id} photo={photoOf(a.id)} className={cn('ring-background size-10', i > 0 && '-ml-3')} />
          ))}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-heading truncate text-lg leading-tight font-semibold">{thread?.title ?? ' '}</h2>
          <p data-testid="thread-people" className="text-muted-foreground truncate text-xs">
            You{members.map((a, i) => (i === members.length - 1 ? ` and ${a.name}` : `, ${a.name}`)).join('')}
          </p>
        </div>
        {thread && (
          <ConfirmButton title={`Delete "${thread.title}"?`} description="Its messages are deleted too. This cannot be undone." onConfirm={() => void remove()} disabled={busy}>
            <Trash2 /> <span className="sr-only sm:not-sr-only">Delete</span>
          </ConfirmButton>
        )}
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-5 md:px-6">
        {thread === null ? (
          !error && <p className="text-muted-foreground text-sm">Loading messages…</p>
        ) : groups.length === 0 && !busy ? (
          <div className="m-auto">
            <EmptyState icon={MessagesSquare} title="No messages yet">
              Say something to start. Write @{members[0]?.name ?? 'name'} to ask just one of them.
            </EmptyState>
          </div>
        ) : (
          groups.map((group, i) => {
            const mine = group.author === YOU;
            const newDay = i === 0 || dayKey(groups[i - 1].at) !== dayKey(group.at);
            return (
              <div key={group.messages[0].id} className="flex flex-col gap-4">
                {newDay && (
                  <div role="separator" aria-label={dayLabel(group.at)} className="flex items-center gap-4 py-1">
                    <span className="bg-border h-px flex-1" />
                    <span className="text-muted-foreground text-[11px] font-semibold tracking-[0.12em] uppercase">{dayLabel(group.at)}</span>
                    <span className="bg-border h-px flex-1" />
                  </div>
                )}
                <article
                  data-testid="message-group"
                  className={cn('motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 flex gap-3 duration-300', mine && 'flex-row-reverse')}
                >
                  {!mine && <AgentAvatar photo={photoOf(group.author)} className="size-10" />}
                  <div className={cn('flex min-w-0 flex-1 flex-col gap-1', mine ? 'items-end' : 'items-start')}>
                    <p className={cn('flex items-baseline gap-2 px-1', mine && 'flex-row-reverse')}>
                      <span className="text-sm font-semibold">{nameOf(group.author)}</span>
                      <time dateTime={group.at} className="text-muted-foreground text-[11px] tabular-nums">
                        {clock(group.at)}
                      </time>
                    </p>
                    {group.messages.map((m) => (
                      <p
                        key={m.id}
                        data-testid="message"
                        className={cn(
                          'w-fit max-w-[min(36rem,85%)] rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed break-words whitespace-pre-wrap',
                          mine
                            ? 'from-cta-from via-cta-via to-cta-to text-cta-foreground shadow-cta-from/20 rounded-tr-md bg-linear-135 font-medium shadow-md'
                            : cn('rounded-tl-md', bubbleOf(m.author)),
                        )}
                      >
                        {m.text}
                      </p>
                    ))}
                  </div>
                </article>
              </div>
            );
          })
        )}
        {replies.length > 0 && (
          <div data-testid="suggested-replies" role="group" aria-label="Suggested replies" className="flex flex-wrap gap-2 pl-13">
            {replies.map((s) => (
              <Button key={s} type="button" variant="outline" size="sm" className="border-primary/80 dark:border-primary/50 max-w-full rounded-full" onClick={() => void send(s)}>
                <Sparkles /> <span className="truncate">{s}</span>
              </Button>
            ))}
          </div>
        )}
        {typing && (
          <div data-testid="agent-typing" className="motion-safe:animate-in motion-safe:fade-in flex items-end gap-3">
            <AgentAvatar photo={photoOf(typing.id)} className="size-10" />
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground px-1 text-xs">{typing.name} is typing…</span>
              {/* Typing bubble: three dots that bounce one after another. */}
              <span aria-hidden className={cn('flex w-fit items-center gap-1 rounded-2xl rounded-tl-md px-4 py-3.5', bubbleOf(typing.id))}>
                {[0, 150, 300].map((delay) => (
                  <span key={delay} className="bg-primary size-1.5 rounded-full motion-safe:animate-bounce" style={{ animationDelay: `${delay}ms` }} />
                ))}
              </span>
            </div>
          </div>
        )}
        <div ref={bottom} />
      </div>

      <form
        className="flex flex-col gap-2 border-t px-4 pt-3 pb-4 md:px-6"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <ErrorAlert message={error} />
        <div className="bg-background/60 focus-within:ring-ring/50 flex items-end gap-1 rounded-2xl border p-1.5 transition-shadow focus-within:ring-2">
          <label htmlFor="thread-message" className="sr-only">
            Message
          </label>
          <textarea
            id="thread-message"
            rows={1}
            value={draft}
            maxLength={4000}
            disabled={thread === null}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void send();
              }
            }}
            placeholder={members.length ? `Message ${members.map((a) => a.name).join(', ')}…` : 'Message…'}
            className="placeholder:text-muted-foreground max-h-40 min-h-9 min-w-0 flex-1 resize-none bg-transparent px-2.5 py-2 text-[15px] focus:outline-none"
          />
          <Button type="submit" size="icon" aria-label="Send" disabled={!draft.trim() || busy || thread === null} className="rounded-xl">
            <ArrowUp />
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {/* Let one of them speak next without writing anything, so they can keep talking among themselves. */}
          {members.map((a) => (
            <Button key={a.id} type="button" variant="outline" size="sm" className="rounded-full" disabled={busy || thread === null} onClick={() => void answer([a])}>
              <AgentAvatar photo={photoOf(a.id)} className="size-5 ring-1" /> {a.name} next
            </Button>
          ))}
          <label className="text-muted-foreground ml-auto flex items-center gap-2 text-xs">
            <Switch checked={aloud} onCheckedChange={setAloud} aria-label="Read replies aloud" />
            Read replies aloud
          </label>
        </div>
      </form>
    </section>
  );
}
