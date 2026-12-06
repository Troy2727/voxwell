import { useEffect, useRef, useState } from 'react';
import { MessagesSquare, Play, Square, X } from 'lucide-react';
import { api, sendJson } from '@/api';
import { ChoiceSelect } from '@/components/choice-select';
import { EmptyState, ErrorAlert, message } from '@/components/page';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import AgentAvatar from './AgentAvatar';
import type { Agent } from './types';

const LINES = 6; // three each, then they stop
const HISTORY = 12; // as in Conversation: the server uses at most this many earlier messages

interface Line {
  who: 'a' | 'b';
  text: string;
}

/** A pair's last talk as the server keeps it: each line names the agent that said it. */
interface SavedTalk {
  topic: string;
  lines: { agent: string; text: string }[];
}

/**
 * Two agents talk to each other out loud: `a` opens on a topic, then each one's reply is the other's
 * next message, spoken in its own voice, until LINES lines or Stop.
 */
export default function AgentsTalk({ a, others, photoOf, onClose }: {
  a: Agent;
  /** The agents `a` can talk with. */
  others: Agent[];
  photoOf: (id: string) => string;
  onClose: () => void;
}) {
  const [partnerId, setPartnerId] = useState(others[0]?.id ?? '');
  const [topic, setTopic] = useState('');
  const [lines, setLines] = useState<Line[]>([]);
  const [turn, setTurn] = useState<{ who: 'a' | 'b'; speaking: boolean } | null>(null);
  const [error, setError] = useState('');
  const stopped = useRef(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const b = others.find((o) => o.id === partnerId) ?? others[0];

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'end' });
  }, [lines, turn]);
  // The pair's last talk is there when you open it, like a chat thread.
  const talkUrl = b ? `/api/agents/talks/${a.id}/${b.id}` : '';
  useEffect(() => {
    if (!talkUrl) return;
    let current = true;
    setLines([]);
    api<SavedTalk>(talkUrl)
      .then((t) => {
        if (!current) return;
        setLines(t.lines.map((l) => ({ who: l.agent === a.id ? 'a' : 'b', text: l.text })));
        setTopic(t.topic);
      })
      .catch(() => {}); // nothing saved, or a Voxwell from before saved talks: start empty
    return () => {
      current = false;
    };
  }, [talkUrl, a.id]);
  // Leaving (another agent, another page) ends the conversation and its sound.
  useEffect(() => () => {
    stopped.current = true;
    audio.current?.pause();
  }, []);

  /** Plays a spoken reply and resolves when it ends (at once without sound). */
  const speak = (base64: string | undefined) =>
    new Promise<void>((done) => {
      if (!base64 || stopped.current) return done();
      const el = new Audio(`data:audio/wav;base64,${base64}`);
      audio.current = el;
      el.onended = el.onerror = () => done();
      el.play().catch(() => done());
    });

  const start = async () => {
    stopped.current = false;
    setError('');
    setLines([]);
    const said: Line[] = [];
    let next = `You are talking with ${b.name}. Start a short conversation about: ${topic.trim()}. Say only your first line.`;
    try {
      for (let i = 0; i < LINES && !stopped.current; i++) {
        const who = i % 2 ? 'b' : 'a';
        setTurn({ who, speaking: false });
        // From the speaker's side: its own lines are its replies, the other's are what it heard.
        // The newest line is the message itself, so it is left out of the history.
        const history = said.slice(0, -1).slice(-HISTORY).map((l) => ({ role: l.who === who ? 'assistant' : 'user', content: l.text }));
        const r = await sendJson<{ reply: string; audio?: string }>(`/api/agents/agents/${(who === 'a' ? a : b).id}/chat`, 'POST', { message: next, history, speak: true });
        if (stopped.current) break;
        said.push({ who, text: r.reply });
        setLines([...said]);
        setTurn({ who, speaking: true });
        await speak(r.audio);
        next = r.reply;
      }
    } catch (e) {
      setError(message(e));
    } finally {
      setTurn(null);
      if (said.length) {
        const saved: SavedTalk = { topic: topic.trim(), lines: said.map((l) => ({ agent: (l.who === 'a' ? a : b).id, text: l.text })) };
        sendJson(talkUrl, 'PUT', saved).catch(() => {}); // the talk still shows; it just won't be there next time
      }
    }
  };

  const stop = () => {
    stopped.current = true;
    audio.current?.pause();
    setTurn(null);
  };

  const running = turn !== null;
  const nameOf = (who: 'a' | 'b') => (who === 'a' ? a : b).name;

  return (
    <section aria-label={`${a.name} and ${b.name} talk`} className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-center gap-3 border-b px-4 py-3 md:px-6">
        <span className="flex shrink-0">
          <AgentAvatar photo={photoOf(a.id)} className="size-10" />
          <AgentAvatar photo={photoOf(b.id)} className="ring-background -ml-3 size-10" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-heading truncate text-lg leading-tight font-semibold">{`${a.name} and ${b.name}`}</h2>
          <p className="text-muted-foreground truncate text-xs">They take turns, each in its own voice, {LINES} lines in all.</p>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X /> Close
        </Button>
      </header>

      <div className="flex min-h-[45dvh] flex-1 flex-col gap-4 overflow-y-auto px-4 py-5 md:min-h-0 md:px-6">
        {lines.length === 0 && !running ? (
          <div className="m-auto">
            <EmptyState icon={MessagesSquare} title={`${a.name} starts, ${b.name} answers`}>
              Pick who {a.name} talks with, give them a topic and press Start.
            </EmptyState>
          </div>
        ) : (
          lines.map((l, i) => (
            <div
              key={i}
              data-testid="talk-line"
              className={cn(
                'motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 flex max-w-[min(36rem,85%)] gap-2.5 duration-300',
                l.who === 'b' ? 'flex-row-reverse self-end' : 'self-start',
              )}
            >
              <AgentAvatar photo={photoOf((l.who === 'a' ? a : b).id)} className="mt-0.5 size-8" />
              <div className={cn('flex min-w-0 flex-col gap-1', l.who === 'b' && 'items-end')}>
                <span className="text-muted-foreground px-1 text-xs font-medium">{nameOf(l.who)}</span>
                <p
                  className={cn(
                    'rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap',
                    l.who === 'b'
                      ? 'from-cta-from via-cta-via to-cta-to text-cta-foreground shadow-cta-from/20 rounded-tr-md bg-linear-135 font-medium shadow-md'
                      : 'bg-card ring-border rounded-tl-md ring-1 ring-inset',
                  )}
                >
                  {l.text}
                </p>
              </div>
            </div>
          ))
        )}
        {turn && !turn.speaking && (
          // Typing bubble on the side of whoever is thinking.
          <div aria-hidden className={cn('motion-safe:animate-in motion-safe:fade-in flex items-end gap-2.5', turn.who === 'b' ? 'flex-row-reverse self-end' : 'self-start')}>
            <AgentAvatar photo={photoOf((turn.who === 'a' ? a : b).id)} className="size-8" />
            <span className="bg-card ring-border flex items-center gap-1 rounded-2xl px-4 py-3.5 ring-1 ring-inset">
              {[0, 150, 300].map((delay) => (
                <span key={delay} className="bg-primary size-1.5 rounded-full motion-safe:animate-bounce" style={{ animationDelay: `${delay}ms` }} />
              ))}
            </span>
          </div>
        )}
        <div ref={bottom} />
      </div>

      <div className="flex flex-col gap-3 border-t px-4 pt-3 pb-4 md:px-6">
        <ErrorAlert message={error} />
        <p role="status" className="text-live min-h-4 text-xs font-medium">
          {turn ? `${nameOf(turn.who)} is ${turn.speaking ? 'speaking' : 'thinking'}…` : ''}
        </p>
        <div className="grid gap-2 sm:grid-cols-[12rem_1fr_auto]">
          <ChoiceSelect
            aria-label="Talks with"
            options={others.map((o) => [o.id, o.name] as const)}
            value={b.id}
            onChange={setPartnerId}
            disabled={running}
          />
          <Input
            aria-label="Topic"
            placeholder="What should they talk about?"
            value={topic}
            maxLength={200}
            disabled={running}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && topic.trim() && !running && void start()}
            className="rounded-2xl"
          />
          {running ? (
            <Button variant="outline" className="rounded-full" onClick={stop}>
              <Square /> Stop
            </Button>
          ) : (
            <Button className="rounded-full" onClick={() => void start()} disabled={!topic.trim()}>
              <Play /> Start
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
