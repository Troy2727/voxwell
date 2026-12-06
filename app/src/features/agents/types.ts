export interface Agent {
  id: string;
  name: string;
  system_prompt: string;
  voice: string;
  language: string;
  tools: string[];
  follow_languages: string[];
  mood_match: boolean;
  /** Which of the agent photos it shows; -1 (or missing, from an older server): one by its place in the list. */
  photo?: number;
}

export interface AgentStatus {
  ready: boolean;
  tools: { name: string; description: string }[];
  languages: string[];
}

export interface ToolCall {
  tool: string;
  arguments: unknown;
  result?: string;
  error?: string;
}
