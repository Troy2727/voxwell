/** A message in a thread: written by "you" or by one of the thread's agents (its id). */
export interface ThreadMessage {
  id: string;
  author: string;
  text: string;
  at: string;
}

/** A thread as the list shows it: its newest message instead of all of them. */
export interface ThreadSummary {
  id: string;
  title: string;
  agents: string[];
  created_at: string;
  last_at: string;
  last: ThreadMessage | null;
}

/** Short replies you could send after an agent's message (`after`, its id). */
export interface Suggestions {
  after: string | null;
  suggestions: string[];
}

export interface Thread {
  id: string;
  title: string;
  agents: string[];
  created_at: string;
  messages: ThreadMessage[];
  suggestions?: Suggestions;
}

export const YOU = 'you';

/** "now", "5m", "3h", "2d", then "Dec 4", like a messenger's conversation list. */
export function shortAgo(iso: string) {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return 'now';
  if (minutes < 60) return `${minutes}m`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}h`;
  if (minutes < 60 * 24 * 7) return `${Math.floor(minutes / 60 / 24)}d`;
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
