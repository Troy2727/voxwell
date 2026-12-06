import { useState } from 'react';
import { cn } from '@/lib/utils';

// Six different people for the agents: the one each agent picked, or taken in turn down the list (Unsplash, free to use).
// The backend checks a picked photo against this count (PHOTOS in backend/voxwell/features/agents/store.py).
const PHOTOS = [
  'photo-1599566150163-29194dcaad36',
  'photo-1535713875002-d1d0cf377fde',
  'photo-1580489944761-15a19d654956',
  'photo-1438761681033-6461ffad8d80',
  'photo-1472099645785-5658abf4ff4e',
  'photo-1544725176-7c40e5a71c5e',
].map((p) => `https://images.unsplash.com/${p}?auto=format&fit=crop&w=160&h=160&q=80`);

export const PHOTO_COUNT = PHOTOS.length;

/** Photo number `index` (wrapping round), e.g. the agent's place in the list. */
export const agentPhoto = (index: number) => PHOTOS[Math.max(0, index) % PHOTOS.length];

/** An agent's picture: its photo, or the Voxwell V on the logo's navy when there is none or it can't load (offline). */
export default function AgentAvatar({ photo, className }: { photo?: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <span aria-hidden className={cn('relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#182433] ring-2 ring-white/10 transition-shadow', className)}>
      {photo && !failed ? (
        <img src={photo} alt="" onError={() => setFailed(true)} className="size-full object-cover object-top" />
      ) : (
        <img src="mark.svg" alt="" className="size-[55%]" />
      )}
    </span>
  );
}
