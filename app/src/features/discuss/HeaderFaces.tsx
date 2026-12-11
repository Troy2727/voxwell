import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import AgentAvatar from '../agents/AgentAvatar';
import type { Agent } from '../agents/types';

// Each face is 40px and tucks 12px under the one before, so they start 28px apart.
const STEP = 28;

/**
 * The agents in a thread as overlapping faces. Hovering, focusing or tapping one lifts it, and a single
 * label below, lined up with the face, slides from face to face with its name and how to ask just that agent.
 */
export default function HeaderFaces({ agents, photoOf }: { agents: Agent[]; photoOf: (id: string) => string | undefined }) {
  const [active, setActive] = useState<number | null>(null);
  // The last face pointed at, so the label keeps its text while it fades out.
  const [last, setLast] = useState(0);
  const point = (i: number) => {
    setActive(i);
    setLast(i);
  };
  const shown = agents[last];
  const root = useRef<HTMLDivElement>(null);
  // What pressed the face: a finger or pen toggles its label on the click that follows.
  const pressedBy = useRef<string | null>(null);

  // A tap anywhere else puts the label away (iOS does not focus buttons, so blur alone is not enough).
  useEffect(() => {
    if (active === null) return;
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setActive(null);
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [active]);

  return (
    <div
      ref={root}
      className="relative flex shrink-0"
      onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}
    >
      {agents.map((a, i) => (
        <button
          key={a.id}
          type="button"
          aria-label={a.name}
          aria-describedby={active === i ? 'header-face-label' : undefined}
          onPointerEnter={(e) => e.pointerType === 'mouse' && point(i)}
          onPointerDown={(e) => (pressedBy.current = e.pointerType)}
          onClick={() => {
            if (pressedBy.current === 'touch' || pressedBy.current === 'pen') {
              if (active === i) setActive(null);
              else point(i);
            }
            pressedBy.current = null;
          }}
          // A tap focuses too, but its click does the toggling.
          onFocus={() => pressedBy.current !== 'touch' && pressedBy.current !== 'pen' && point(i)}
          onBlur={() => setActive(null)}
          className={cn(
            'focus-visible:ring-ring relative touch-manipulation rounded-full transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] focus-visible:outline-none focus-visible:ring-2 motion-reduce:transition-none',
            i > 0 && '-ml-3',
            active === i && 'z-10 -translate-y-1/4 motion-reduce:translate-y-0',
          )}
        >
          <AgentAvatar photo={photoOf(a.id)} className="ring-background size-10" />
        </button>
      ))}
      {shown && (
        <div
          aria-hidden={active === null}
          style={{ left: last * STEP }}
          className={cn(
            'pointer-events-none absolute top-full z-50 mt-2 origin-top-left transition-[left,opacity,scale] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
            active === null ? 'scale-90 opacity-0' : 'scale-100 opacity-100',
          )}
        >
          <div
            id="header-face-label"
            role="tooltip"
            className="bg-popover text-popover-foreground flex flex-col items-start rounded-md border px-3 py-1.5 whitespace-nowrap shadow-md"
          >
            <span className="text-sm font-semibold">{shown.name}</span>
            <span className="text-muted-foreground text-xs">Write @{shown.name} to ask only them</span>
          </div>
        </div>
      )}
    </div>
  );
}
