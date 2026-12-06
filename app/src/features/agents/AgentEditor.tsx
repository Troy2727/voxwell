import { useState } from 'react';
import { Save, Trash2 } from 'lucide-react';
import { sendJson, type Voice } from '@/api';
import { ChoiceSelect } from '@/components/choice-select';
import { ConfirmButton } from '@/components/confirm-button';
import { ErrorAlert, Field, message, Section } from '@/components/page';
import { VoiceSelect } from '@/components/voice-select';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import AgentAvatar, { agentPhoto, PHOTO_COUNT } from './AgentAvatar';
import type { Agent, AgentStatus } from './types';

const names = new Intl.DisplayNames(['en'], { type: 'language' });

/** Create or edit a saved agent. `agent` null means a new one. */
export default function AgentEditor({ agent, photo: shownPhoto, status, voices, onSaved, onDeleted, onCancel }: {
  agent: Agent | null;
  /** The photo it shows now (or would, when new): picked at the start. */
  photo: number;
  status: AgentStatus;
  voices: Voice[] | null;
  onSaved: (agent: Agent) => void;
  onDeleted: (id: string) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(agent?.name ?? '');
  const [prompt, setPrompt] = useState(agent?.system_prompt ?? 'You are a friendly assistant. Keep answers short.');
  const [voice, setVoice] = useState(agent?.voice ?? '');
  const [language, setLanguage] = useState(agent?.language ?? 'en');
  const [tools, setTools] = useState<string[]>(agent?.tools ?? []);
  const [follow, setFollow] = useState<string[]>(agent?.follow_languages ?? []);
  const [moodMatch, setMoodMatch] = useState(agent?.mood_match ?? false);
  const [photo, setPhoto] = useState(shownPhoto);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const languages = status.languages
    .map((c) => [c, names.of(c) ?? c] as [string, string])
    .sort((a, b) => a[1].localeCompare(b[1]));

  const save = async () => {
    setBusy(true);
    setError('');
    try {
      const body = { name, system_prompt: prompt, voice, language, tools, follow_languages: follow.filter((c) => c !== language), mood_match: moodMatch, photo };
      const saved = agent
        ? await sendJson<Agent>(`/api/agents/agents/${agent.id}`, 'PUT', body)
        : await sendJson<Agent>('/api/agents/agents', 'POST', body);
      onSaved(saved);
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!agent) return;
    setBusy(true);
    try {
      await sendJson(`/api/agents/agents/${agent.id}`, 'DELETE');
      onDeleted(agent.id);
    } catch (e) {
      setError(message(e));
      setBusy(false);
    }
  };

  return (
    <Section title={agent ? `Edit ${agent.name}` : 'New agent'}>
      <Field label="Name" htmlFor="agent-name">
        <Input id="agent-name" value={name} maxLength={80} disabled={busy} onChange={(e) => setName(e.target.value)} />
      </Field>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm leading-none font-medium">Photo</legend>
        <div className="flex flex-wrap gap-3">
          {Array.from({ length: PHOTO_COUNT }, (_, i) => (
            <label key={i} className="group/photo cursor-pointer rounded-full">
              <input
                type="radio"
                name="agent-photo"
                className="peer sr-only"
                aria-label={`Photo ${i + 1}`}
                checked={photo === i}
                disabled={busy}
                onChange={() => setPhoto(i)}
              />
              <AgentAvatar
                photo={agentPhoto(i)}
                className="size-12 peer-checked:ring-cta-to peer-checked:shadow-cta-from/40 peer-checked:shadow-lg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring group-hover/photo:ring-primary/50 peer-disabled:opacity-60"
              />
            </label>
          ))}
        </div>
      </fieldset>
      <Field label="Instructions" htmlFor="agent-prompt" hint="Who the agent is and how it should answer. Replies are spoken, so short is better.">
        <Textarea id="agent-prompt" rows={4} maxLength={4000} value={prompt} disabled={busy} onChange={(e) => setPrompt(e.target.value)} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Voice">
          <VoiceSelect voices={voices} value={voice} onChange={setVoice} disabled={busy} />
        </Field>
        <Field label="Language" hint="What it listens for and speaks.">
          <ChoiceSelect options={languages} value={language} disabled={busy} onChange={(c) => { setLanguage(c); setFollow((list) => list.filter((x) => x !== c)); }} />
        </Field>
      </div>
      <Field label="Also follow the user into" hint="When you switch to one of these mid-conversation, the agent answers in it with the same voice. None: it stays in its main language.">
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          {languages.filter(([c]) => c !== language).map(([c, label]) => (
            <label key={c} className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={follow.includes(c)}
                disabled={busy}
                onCheckedChange={(on) => setFollow((list) => (on ? [...list, c] : list.filter((x) => x !== c)))}
              />
              {label}
            </label>
          ))}
        </div>
      </Field>
      <Field label="Tools" hint="Read-only helpers the agent may use. It cannot run anything else.">
        <div className="flex flex-col gap-2">
          {status.tools.map((t) => (
            <label key={t.name} className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={tools.includes(t.name)}
                disabled={busy}
                onCheckedChange={(on) => setTools((list) => (on ? [...list, t.name] : list.filter((x) => x !== t.name)))}
              />
              <span className="font-medium">{t.name.replace('_', ' ')}</span>
              <span className="text-muted-foreground">{t.description}</span>
            </label>
          ))}
        </div>
      </Field>
      <label className="flex items-start gap-2 text-sm">
        <Checkbox className="mt-0.5" checked={moodMatch} disabled={busy} onCheckedChange={(on) => setMoodMatch(on === true)} aria-label="Mood match" />
        <span>
          <span className="font-medium">Mood match</span>
          <span className="text-muted-foreground block">Adjusts how the agent sounds to match how you sound.</span>
        </span>
      </label>
      <div role="alert">
        <ErrorAlert message={error} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={save} disabled={busy || !name.trim()}>
          <Save /> Save
        </Button>
        <Button variant="ghost" onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
        {agent && (
          <div className="ml-auto">
            <ConfirmButton title={`Delete ${agent.name}?`} onConfirm={remove} disabled={busy}>
              <Trash2 /> Delete
            </ConfirmButton>
          </div>
        )}
      </div>
    </Section>
  );
}
