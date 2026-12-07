<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/design/voxwell-lockup-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="docs/readme/voxwell-lockup-light.svg" />
  <img src="docs/readme/voxwell-lockup-light.svg" alt="Voxwell Voice Studio" width="440" />
</picture>

<img src="docs/readme/voxwell-banner.gif" alt="Voxwell Voice Studio: a complete voice studio that runs on your machine. Clone and design voices, dub videos, transcribe and talk to voice agents. Every model runs locally. 100% local, MIT licensed, CLI + MCP, OpenAI-compatible API." width="100%" />

<p>
  <a href="https://github.com/Troy2727/voxwell/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/Troy2727/voxwell/actions/workflows/ci.yml/badge.svg" /></a>
  <a href="https://www.python.org"><img alt="Python 3.11" src="docs/readme/badges/python-3-11.svg" /></a>
  <a href="https://fastapi.tiangolo.com"><img alt="FastAPI" src="docs/readme/badges/fastapi.svg" /></a>
  <a href="https://pytorch.org"><img alt="PyTorch" src="docs/readme/badges/pytorch.svg" /></a>
  <a href="https://huggingface.co"><img alt="Hugging Face" src="docs/readme/badges/hugging-face.svg" /></a>
  <a href="https://docs.astral.sh/uv/"><img alt="uv" src="docs/readme/badges/uv.svg" /></a>
  <a href="https://ffmpeg.org"><img alt="FFmpeg" src="docs/readme/badges/ffmpeg.svg" /></a>
  <a href="https://react.dev"><img alt="React 19" src="docs/readme/badges/react-19.svg" /></a>
  <a href="https://www.typescriptlang.org"><img alt="TypeScript 5" src="docs/readme/badges/typescript-5.svg" /></a>
  <a href="https://vite.dev"><img alt="Vite 6" src="docs/readme/badges/vite-6.svg" /></a>
  <a href="https://tailwindcss.com"><img alt="Tailwind CSS 4" src="docs/readme/badges/tailwind-css-4.svg" /></a>
  <a href="https://ui.shadcn.com"><img alt="shadcn/ui" src="docs/readme/badges/shadcn-ui.svg" /></a>
  <a href="https://www.electronjs.org"><img alt="Electron 33" src="docs/readme/badges/electron-33.svg" /></a>
  <a href="https://supabase.com"><img alt="Supabase (optional)" src="docs/readme/badges/supabase-optional.svg" /></a>
  <a href="https://vercel.com"><img alt="Vercel" src="docs/readme/badges/vercel.svg" /></a>
  <a href="https://github.com/features/actions"><img alt="GitHub Actions" src="docs/readme/badges/github-actions.svg" /></a>
  <a href="LICENSE"><img alt="License: MIT" src="docs/readme/badges/license-mit.svg" /></a>
</p>

<p>
  <a href="#-features">Features</a> ·
  <a href="#-how-it-fits-together">Architecture</a> ·
  <a href="#-how-dubbing-works">Dubbing</a> ·
  <a href="#-quick-start">Quick start</a> ·
  <a href="#-integrations">Integrations</a> ·
  <a href="#-models-and-licenses">Models</a>
</p>

<br/>

<a href="https://cdn.jsdelivr.net/gh/Troy2727/voxwell@b1cc4bf9fd8991b40d82b09aba61c6d67f0ecb0b/docs/readme/voxwell-hero-demo.mp4" title="Watch the full demo with sound">
  <img src="docs/readme/screenshots/animated/hero-demo.gif" alt="Clips from the Voxwell demo video: designing a voice, cloning a voice, composing music, dubbing a video and transcribing audio. Click to watch the full one-minute demo with sound." width="100%" />
</a>
<br />
<sub>Click to watch the full demo with sound.</sub>

</div>

<br/>

## <img src="docs/readme/icons/info.svg" width="24" height="24" alt="" /> What is Voxwell?

Voxwell is a **local-first voice studio**: voice cloning, voice design, video dubbing, dictation, transcription, live translation and voice agents in one desktop app. One local server runs open models on your CPU or GPU, and the app, the `voxwell` command line, an MCP server and an OpenAI-compatible API all share it.

> No cloud service, no per-minute billing, no uploads. Model weights download once, on first use; after that, everything happens on your machine.

Voxwell is **MIT licensed**, and every model it runs allows commercial use ([one documented exception](#-models-and-licenses)). A test fails the build if a GPL, AGPL or non-commercial package is ever installed.

<br/>

## <img src="docs/readme/icons/layout-dashboard.svg" width="24" height="24" alt="" /> Take a look

<a href="https://github.com/Troy2727/voxwell/blob/main/docs/readme/screenshots/animated/tour-v2.gif" title="Open this screenshot full size">
  <img src="docs/readme/screenshots/animated/tour-v2.gif" alt="A tour of the Voxwell dashboard: the Gallery of ready-made voices, then the Voice cloning, Voice remix, Music, Dubbing, Voice agents, Live translation, Transcribe and Integrations pages." width="100%" />
</a>

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://github.com/Troy2727/voxwell/blob/main/docs/readme/screenshots/animated/voice-cloning-v2.gif" title="Open this screenshot full size">
        <img src="docs/readme/screenshots/animated/voice-cloning-v2.gif" alt="Voice cloning page, with the reference clip drop zone highlighted." width="100%" />
      </a>
      <p><b>Voice cloning</b><br/><sub>Upload a few seconds of speech, then make it say anything.</sub></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://github.com/Troy2727/voxwell/blob/main/docs/readme/screenshots/animated/dubbing-v2.gif" title="Open this screenshot full size">
        <img src="docs/readme/screenshots/animated/dubbing-v2.gif" alt="Dubbing page, with the target language and voice pickers highlighted." width="100%" />
      </a>
      <p><b>Dubbing</b><br/><sub>Pick a language; keep the original voice or use one of yours.</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://github.com/Troy2727/voxwell/blob/main/docs/readme/screenshots/animated/voice-agents-v2.gif" title="Open this screenshot full size">
        <img src="docs/readme/screenshots/animated/voice-agents-v2.gif" alt="Voice agents page, with the Hold to talk and Live conversation buttons highlighted." width="100%" />
      </a>
      <p><b>Voice agents</b><br/><sub>Type, hold to talk, or have a live conversation.</sub></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://github.com/Troy2727/voxwell/blob/main/docs/readme/screenshots/animated/live-translation-v2.gif" title="Open this screenshot full size">
        <img src="docs/readme/screenshots/animated/live-translation-v2.gif" alt="Live translation page, with the Start button highlighted." width="100%" />
      </a>
      <p><b>Live translation</b><br/><sub>Speak one language, hear another, turn by turn.</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://github.com/Troy2727/voxwell/blob/main/docs/readme/screenshots/animated/transcribe-v2.gif" title="Open this screenshot full size">
        <img src="docs/readme/screenshots/animated/transcribe-v2.gif" alt="Transcribe page, with the file drop zone and the speaker labels option highlighted." width="100%" />
      </a>
      <p><b>Transcribe</b><br/><sub>TXT, SRT or VTT, with speaker labels or your own script.</sub></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://github.com/Troy2727/voxwell/blob/main/docs/readme/screenshots/animated/integrations-v2.gif" title="Open this screenshot full size">
        <img src="docs/readme/screenshots/animated/integrations-v2.gif" alt="Integrations page, with the table of CLI commands and matching MCP tools highlighted." width="100%" />
      </a>
      <p><b>Integrations</b><br/><sub>Every CLI command, with its matching MCP tool.</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://github.com/Troy2727/voxwell/blob/main/docs/readme/screenshots/animated/music.gif" title="Open this screenshot full size">
        <img src="docs/readme/screenshots/animated/music.gif" alt="Music page, with the Style box highlighted." width="100%" />
      </a>
      <p><b>Music</b><br/><sub>Describe a style; get a song with sung lyrics, or an instrumental.</sub></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://github.com/Troy2727/voxwell/blob/main/docs/readme/screenshots/animated/voice-remix.gif" title="Open this screenshot full size">
        <img src="docs/readme/screenshots/animated/voice-remix.gif" alt="Voice remix page, with the Low, Medium, High and Max strength choices highlighted." width="100%" />
      </a>
      <p><b>Voice remix</b><br/><sub>Describe a new voice and choose how far to move from the original.</sub></p>
    </td>
  </tr>
</table>

<p align="center"><sub>Click any screenshot to see it full size.</sub></p>

<br/>

## <img src="docs/readme/icons/sparkles.svg" width="24" height="24" alt="" /> Features

### New: more expressive, real-time voices

| Feature | Where | What it does |
| --- | --- | --- |
| **Flow replies** | Voice agents | In a live conversation the agent starts speaking after its first sentence, instead of after the whole answer. |
| **Cut-in** | Voice agents | Talk over the agent and it stops; the chat keeps only what you heard. Turn it off for loud speakers. |
| **Mood match** | Voice agents | The agent answers in a tone that fits the mood of what you said, and each reply shows that mood. |
| **Language follow** | Voice agents | Switch language mid-conversation and the agent answers in it, in the same voice. |
| **Cue tags** | Voice cloning | Write `[laugh]`, `[sigh]` or `[whispering]` in English text and the voice acts it out. Pick them from the Cues menu or type `/`. |
| **Tone memory** | Audiobook | A local AI reads each paragraph with the ones around it, so the narration keeps a steady tone. |
| **Shared words** | Pronunciation | Add a word once under All languages and every language says it your way. |

### New: dictation

| Feature | Where | What it does |
| --- | --- | --- |
| **Paste in place** | Dictation (desktop app) | Turn it on and the shortcut types your words where your cursor is, in any app. |
| **Known words** | Pronunciation | The names and jargon in your lists are spelled your way when you dictate or transcribe. |
| **Mic check** | Dictation | If your microphone hears nothing, you're warned while you're still recording. |
| **Dictation clean-up** | Dictation | A local AI model removes filler words, fixes punctuation, or makes the text formal or concise, with the original one click away. |

### New: voice cloning

| Feature | Where | What it does |
| --- | --- | --- |
| **`@` and `/` menus** | Voice cloning | In the text box, type `@` to pick a voice or `/` to add a pause or a cue tag. Ctrl/Cmd+Enter generates. |
| **Whose voice?** | Voice cloning | Before a clip is cloned, Voxwell asks whose voice it is, and won't clone someone who hasn't agreed. |
| **Take queue** | Voice cloning | Keep adding takes while one renders; they run one after another, even while you use other pages. |
| **Natural pauses** | Voice cloning, Stories, Audiobook | Pauses are filled with the recording's own quiet background instead of silence. |
| **Free the GPU** | Voice cloning | Once Voxwell has finished speaking, the speech model moves to system RAM so other apps can use the graphics card. |
| **Now playing bar** | Voice cloning, Projects | A clip keeps playing in a bar at the bottom of the app while you change pages. |
| **Voice pronunciation** | Pronunciation | A word list for one saved voice, used whenever that voice speaks. |
| **Join lines** | Stories | Merge neighbouring lines of the same speaker so they're spoken without a break. |
| **Line moods** | Stories | Start a line with `[mood calm]`, `[mood lively]`, `[mood dramatic]` or `[mood intense]` to change how strongly it's delivered. |
| **Convert video** | Tools | Swap the voice in a video for a saved one; the picture and background stay. |

### New: everyday work

| Feature | Where | What it does |
| --- | --- | --- |
| **Run in background** | Home (desktop app) | Turn it on and closing the window keeps Voxwell working from the system tray, so running jobs and the dictation shortcut carry on. Quit from the tray menu. |

### Voices

| Feature | What it does |
| --- | --- |
| **Voice cloning** | Clone a voice from a few seconds of clean speech. Saved voices work everywhere in the app. Add <img src="docs/readme/labels/short.svg" alt="Short" height="24" align="absmiddle" />, <img src="docs/readme/labels/medium.svg" alt="Medium" height="24" align="absmiddle" /> and <img src="docs/readme/labels/long.svg" alt="Long" height="24" align="absmiddle" /> pauses with a click, and set the speech with <img src="docs/readme/labels/speed.svg" alt="Speed" height="24" align="absmiddle" /> and <img src="docs/readme/labels/pitch.svg" alt="Pitch" height="24" align="absmiddle" /> sliders. **Take queue**: keep adding takes while one renders; they wait and run one after another, even while you use other pages. In the text box, `@` picks a voice and `/` adds a pause. **Whose voice?**: before a clip is cloned, Voxwell asks whose voice it is, and won't clone someone who hasn't agreed. |
| **Voice design** | Describe a voice ("warm, low, slight British accent") and Voxwell creates it. |
| **Voice remix** | Turn a saved voice into a new one by describing it, from a light touch (Low) to a full change (Max). The original stays as it is. |
| **Gallery** | Start from one of 40 ready-made voices. <img src="docs/readme/labels/search.svg" alt="Search" height="24" align="absmiddle" /> by name or description ("whispering" finds Sleep Story), filter by <img src="docs/readme/labels/category.svg" alt="category" height="24" align="absmiddle" /> and <img src="docs/readme/labels/gender.svg" alt="gender" height="24" align="absmiddle" /> (Wellness + Female shows 3 voices), or star your favorites. |
| **Collections** | Keep saved voices organized in folders. |
| **Pronunciation** | Teach every voice how to say names, brands and jargon. Each language has one list, and it applies to all speech. **Shared words** go in an All languages list that every language uses; a language's own entry wins there. **Known words:** dictation and transcription recognize the words in these lists too, so your names and jargon are spelled your way. **Voice pronunciation** keeps a word list for one saved voice; it wins over the language list whenever that voice speaks. |

### Speech and sound

| Feature | What it does |
| --- | --- |
| **Stories** | A script with a different voice for each speaker, or an SRT subtitle file spoken in one voice, each line at its time, with <img src="docs/readme/labels/generate-from-subtitles.svg" alt="Generate from subtitles" height="24" align="absmiddle" />. **Join lines** merges neighbouring lines of the same speaker into one, so they're spoken without a break. **Line moods**: start a line with `[mood calm]`, `[mood lively]`, `[mood dramatic]` or `[mood intense]` to change how strongly it is delivered (not on English lines with cue tags, which their own model speaks). |
| **Audiobook** | Drop in an EPUB, <img src="docs/readme/labels/pdf.svg" alt="PDF" height="24" align="absmiddle" />, <img src="docs/readme/labels/word-docx.svg" alt="Word (.docx)" height="24" align="absmiddle" />, TXT or Markdown file and narrate it chapter by chapter. You can stop and resume. Scanned PDFs can't be read. With **Tone memory** on, a local AI keeps the narration's tone steady from paragraph to paragraph. |
| **Effects** | Use the <img src="docs/readme/labels/speed.svg" alt="Speed" height="24" align="absmiddle" /> and <img src="docs/readme/labels/pitch.svg" alt="Pitch" height="24" align="absmiddle" /> sliders, or add reverb, distance, background noise or stereo pan, to any recording or while generating in Voice cloning and Stories. |
| **Pauses** | Put `[pause]` or `[pause 2.5]` in any text to add silence, up to 10 seconds. The Voice cloning page has <img src="docs/readme/labels/short.svg" alt="Short" height="24" align="absmiddle" />, <img src="docs/readme/labels/medium.svg" alt="Medium" height="24" align="absmiddle" /> and <img src="docs/readme/labels/long.svg" alt="Long" height="24" align="absmiddle" /> buttons for it. In English, text with cue tags such as `[laugh]` or `[sigh]` is spoken by Chatterbox-Turbo, the model that defines them; its Cues menu inserts them, and so does typing `/` in the text box, as in `/sigh`. Turn on **Natural pauses** (Voice cloning, Stories, Audiobook) to fill them with the recording's own quiet background instead of silence. |
| **Free the GPU** | Optional, on the Voice cloning page: once Voxwell has finished speaking, the speech model moves to system RAM so other apps can use the graphics card. The next take moves it back first, so it starts a little slower. |
| **Now playing bar** | Send a clip from Voice cloning or Projects to a player docked at the bottom of the app; it keeps playing while you move between pages, and only one clip plays at a time. |
| **Sound effects** | Describe a sound and generate it with Stable Audio Open. Needs a free Hugging Face token and accepting the model's terms. |
| **Music** | Songs with sung lyrics, or instrumentals, from a description (ACE-Step 1.5). AI can write the lyrics; regenerate any section, follow a style reference, or split a track into vocals and instrumental. Installs once from the Music page (about 12 GB). |

### Video and translation

| Feature | What it does |
| --- | --- |
| **Dubbing** | Dub one video, a batch, or every video dropped into a watched folder. It can keep each speaker's own voice. |
| **Live translation** | Speak in one language and hear the translation in another, turn by turn, in a saved voice or the default one. |

### Listening and text

| Feature | What it does |
| --- | --- |
| **Dictation** | Record and transcribe, or go live: each turn is transcribed when you pause. In the desktop app, press Ctrl/Cmd+Shift+Space anywhere: a small overlay shows it's listening, and the text is copied for you to paste. Turn on **Paste in place** and it goes straight where your cursor is, in whatever app you're using (macOS asks for Accessibility access; Linux needs `xdotool` or `wtype`). **Dictation clean-up** (optional) removes filler words, fixes punctuation, or makes the text formal or concise, with the original one click away. **Mic check** warns you while you record if the microphone hears nothing. |
| **Transcribe** | TXT, SRT or VTT, with optional speaker labels ("Speaker 1", "Speaker 2"). |
| **Transcript clean-up** | A local AI model removes filler words, fixes punctuation or makes the text formal. |
| **Subtitles from a script** | Paste a script you already have, add the recording, and every word is timed against the audio. |

### AI and tools

| Feature | What it does |
| --- | --- |
| **Voice agents** | Talk with a local AI model, live or push-to-talk. It answers in a saved voice and can use a few safe, read-only tools: the time, a calculator and your saved voices. With **Language follow** on, it answers in whichever of its languages you switch to when you talk to it, in the same voice. In a live conversation, **Flow replies** speaks each sentence as soon as it is written, instead of after the whole answer, and with **Cut-in** you can talk over it to stop it. With **Mood match** on, its voice follows the mood of what you say. |
| **Discuss** | Threads where you and your voice agents talk it over, like a team chat. After your message each agent in the thread answers in turn and hears the others; write @name to ask just one, or let one of them speak next so they keep talking among themselves. Threads are saved on your computer, and replies can be read aloud in each agent's voice. |
| **AI direction** | Describe how a line should sound, and a local AI model sets the delivery. |
| **Voice tools** | Convert a recording to another voice, swap the voice in a video for a saved one with **Convert video** (picture and background stay), isolate a voice from music and noise, compare voices, fit audio to a length, inspect media files. |
| **Projects** | Everything you make, in one list. |

<br/>

## <img src="docs/readme/icons/network.svg" width="24" height="24" alt="" /> How it fits together

<p align="center">
  <a href="https://github.com/Troy2727/voxwell/blob/main/docs/readme/diagrams/animated/architecture-dark.gif" title="Open this diagram full size">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/readme/diagrams/animated/architecture-dark.gif" />
      <source media="(prefers-color-scheme: light)" srcset="docs/readme/diagrams/animated/architecture-dark.gif" />
      <img src="docs/readme/diagrams/animated/architecture-dark.gif" alt="Voxwell architecture: the desktop and web app, the voxwell command line with its MCP server and agent skill, and any OpenAI SDK all call one local Voxwell server on 127.0.0.1:8765. The server runs local speech, listening and language models and keeps voices and projects in a local data folder. Only model weights come from Hugging Face, once, on first use." width="100%" />
    </picture>
  </a>
  <br />
  <sub>Click the diagram to see it full size.</sub>
</p>

There is **one server, and it only listens on `127.0.0.1`** ([phone access](#-integrations), off by default, comes in through Tailscale). The desktop app starts it, and every other way in is a client of the same HTTP API, so each model loads once and is shared by all of them. Each feature is a folder in `backend/voxwell/features/` with its own FastAPI router, mounted at `/api/<feature>/`.

Models load **lazily**, on the first request that needs them, and use CUDA, then Apple MPS, then the CPU. Voices, projects and results are saved in a local data folder.

<br/>

## <img src="docs/readme/icons/languages.svg" width="24" height="24" alt="" /> How dubbing works

<p align="center">
  <a href="https://github.com/Troy2727/voxwell/blob/main/docs/readme/diagrams/animated/dubbing-dark.gif" title="Open this diagram full size">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/readme/diagrams/animated/dubbing-dark.gif" />
      <source media="(prefers-color-scheme: light)" srcset="docs/readme/diagrams/animated/dubbing-dark.gif" />
      <img src="docs/readme/diagrams/animated/dubbing-dark.gif" alt="The dubbing pipeline: ffmpeg extracts the audio, faster-whisper transcribes it, sherpa-onnx optionally labels the speakers, M2M100 translates each line, Chatterbox speaks every line in the cloned original voice or a saved one, each clip is fitted to its original timing, and ffmpeg puts the new track back on the video with matching subtitles." width="100%" />
    </picture>
  </a>
  <br />
  <sub>Click the diagram to see it full size.</sub>
</p>

Dubbing chains features that also work on their own: **dictation** transcribes, **voice cloning** speaks. By default each line is spoken in the **original speaker's cloned voice**; with speaker labels on, every speaker gets their own clone. Pick a saved voice instead and it speaks every line.

Each new clip is sped up if it runs long, then trimmed to the gap before the next line, so the dub stays in sync with the picture. You get an `.mp4` and a matching `.srt`.

<br/>

## <img src="docs/readme/icons/rocket.svg" width="24" height="24" alt="" /> Quick start

**Command line and MCP server.** One command installs both. It needs [git](https://git-scm.com/downloads) and sets up uv and Python 3.11 for you. On Windows the first run downloads about 6 GB and uses about 11 GB of disk, before any model weights. Run it again to update.

```sh
# macOS and Linux
curl -LsSf https://raw.githubusercontent.com/Troy2727/voxwell/main/install.sh | sh
```

```powershell
# Windows (PowerShell)
irm https://raw.githubusercontent.com/Troy2727/voxwell/main/install.ps1 | iex
```

Then open a new terminal and run `voxwell serve`. It stays running, so use another terminal for `voxwell --help`. The installer prints the full path of the MCP server for your AI assistant's settings. Dubbing and some tools also need [ffmpeg](https://ffmpeg.org/) on your `PATH`.

**The app, from source.** This needs [uv](https://docs.astral.sh/uv/), [Node.js](https://nodejs.org/) and ffmpeg. Run each line from the repo folder, in its own terminal:

```sh
git clone https://github.com/Troy2727/voxwell.git && cd voxwell

(cd backend && uv sync && uv run pytest)     # backend + tests
(cd app && npm install && npm run dev)       # UI on http://localhost:5173
(cd app && VOXWELL_DEV=1 npm run electron)   # desktop shell (starts the backend)
(cd backend && uv run voxwell --help)        # the CLI; its commands need the backend running
```

Model weights download on first use of each feature.

<details>
<summary><b>GPUs, proxies and antivirus</b></summary>

<br/>

- **GPU.** Windows and Linux get CUDA builds of PyTorch, which run on the CPU when there is no NVIDIA GPU. macOS uses Apple's GPU (MPS) when available.
- **HTTPS inspection.** Behind a proxy or antivirus that inspects HTTPS, set `UV_SYSTEM_CERTS=1` for the `uv` commands above. The desktop app sets it for you, and the backend itself always trusts the OS certificate store.
- **Port.** The server listens on `127.0.0.1:8765`. Set `VOXWELL_PORT` to change it.
- **Speech recognition model.** Set `VOXWELL_WHISPER_MODEL=large-v3-turbo` for a more accurate model, especially in noise. It's slower on a CPU and downloads about 1.6 GB once. Choosing your language on the Dictation page also helps a lot in a noisy room.
- **Log.** When an error says "see the Voxwell log", the details are in `logs/voxwell.log` in Voxwell's data folder (`%LOCALAPPDATA%\Voxwell` on Windows, `~/Library/Application Support/Voxwell` on macOS, `~/.local/share/Voxwell` on Linux, or `VOXWELL_DATA_DIR`).

</details>

<details>
<summary><b>Common commands</b></summary>

<br/>

| Where | Command | Purpose |
| :-: | --- | --- |
| `backend/` | `uv sync` | Install the backend and its models' packages |
| `backend/` | `uv run pytest` | Run the backend tests |
| `backend/` | `uv run voxwell` | Start the server on `127.0.0.1:8765` |
| `app/` | `npm run dev` | Vite dev server on `:5173` |
| `app/` | `npm run typecheck` | TypeScript check |
| `app/` | `npm run build` | Typecheck and production build |
| `app/` | `VOXWELL_DEV=1 npm run electron` | Desktop shell against the dev server |

</details>

<br/>

## <img src="docs/readme/icons/plug.svg" width="24" height="24" alt="" /> Integrations

The app's **Integrations** page shows how to connect each of these.

**Command line.** The `voxwell` command can speak, transcribe, edit, align, isolate, clone, design, convert recordings and videos, dub, translate and chat with an agent. Add `--json` to any command for one JSON object per run, ready for scripts.

```sh
voxwell speak "Welcome to the show." --voice Narrator -o welcome.wav
voxwell transcribe interview.mp4 -f srt -o interview.srt
voxwell dub talk.mp4 --to es --speakers        # keep each speaker's own voice
voxwell isolate song.mp3                        # song.voice.wav + song.background.wav
```

**Agent skill.** The Integrations page installs a skill that teaches Claude Code and Codex to use the `voxwell` CLI. Its source is in [`skills/voxwell/SKILL.md`](skills/voxwell/SKILL.md).

**MCP server.** `voxwell-mcp` gives AI assistants like Claude Desktop, Cursor and Claude Code the same commands as tools. It forwards each call to the running app, so models still load only once.

**OpenAI-compatible API.** Point any OpenAI SDK at `http://127.0.0.1:8765/v1`. It supports `audio/speech` (any saved voice) and `audio/transcriptions` (JSON, text, SRT or VTT).

```sh
curl http://127.0.0.1:8765/v1/audio/speech \
  -H "Content-Type: application/json" \
  -d '{"input": "Hello from Voxwell.", "voice": "Narrator", "response_format": "mp3"}' \
  -o hello.mp3
```

**Phone access (optional).** Use Voxwell on your phone while your computer does the work. It's off by default, needs [Tailscale](https://tailscale.com/download) on both devices with the same account, and your computer has to be on.

```sh
voxwell serve --remote          # prints this computer's private address
tailscale serve --bg 8765       # in another terminal; undo with: tailscale serve reset
```

On your phone, open the Voxwell website and save the printed `https://` address once on Home. Every page then works on your phone, live features included. Only your Tailscale account gets in, and only through the Voxwell website, so other websites open on your phone are refused. The printed address also opens a small dictation-only page. This needs the command line, not the desktop app. Tailscale's HTTPS publishes your computer's name in a public certificate log, so rename the computer first if its name is private, and its free plan is for non-commercial use.

**Phone calls (optional).** Callers to your Twilio number hear a greeting in one of your voices. This is off by default. When on, it runs a separate small server that serves only Twilio's two endpoints, so the main app is never exposed.

<br/>

## <img src="docs/readme/icons/cpu.svg" width="24" height="24" alt="" /> Models and licenses

Every model runs locally. Its license is recorded in its feature's `backend/voxwell/features/<feature>/LICENSES.md`.

| Model | Used for | License |
| --- | --- | --- |
| [Chatterbox Multilingual V3](https://huggingface.co/ResembleAI/chatterbox) | Voice cloning, speech, dubbing, voice conversion, voice remix | MIT |
| [Chatterbox-Turbo](https://huggingface.co/ResembleAI/chatterbox-turbo) | Cue tags in English speech (same `chatterbox-tts==0.1.6` package) | MIT |
| [Parler-TTS Mini v1](https://huggingface.co/parler-tts/parler-tts-mini-v1) | Voice design, voice remix | Apache-2.0 |
| [faster-whisper](https://github.com/SYSTRAN/faster-whisper) (Whisper small) | Dictation, transcription | MIT |
| [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) with pyannote segmentation and 3D-Speaker | Speaker labels | Apache-2.0, MIT |
| [M2M100 418M](https://huggingface.co/facebook/m2m100_418M) | Translation | MIT |
| [Qwen2.5-1.5B-Instruct](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct) | AI direction, transcript clean-up, voice agents | Apache-2.0 |
| HTDemucs | Voice isolation | MIT |
| [Stable Audio Open 1.0](https://huggingface.co/stabilityai/stable-audio-open-1.0) | Sound effects | Stability AI Community License |
| [ACE-Step 1.5](https://github.com/ACE-Music/ACE-Step-1.5) | Music (in its own environment; see `features/music/LICENSES.md`) | MIT |

> **The rule:** code and weights must both allow commercial use. Stable Audio Open is the one owner-approved exception: its license is free below US$1M in annual revenue. `backend/tests/test_dependency_licenses.py` fails if a GPL, AGPL or non-commercial package is ever installed.
>
> That is also why voice cloning and dubbing don't support Japanese: the model's Japanese support depends on a GPL-3.0 package.

<br/>

## <img src="docs/readme/icons/key-round.svg" width="24" height="24" alt="" /> Accounts (optional)

Sign-in is off unless the app is built with a [Supabase](https://supabase.com) project. Without one, the app opens straight to the dashboard. To turn it on, set the project's URL and publishable key when you run or build the UI:

```sh
cd app && VITE_SUPABASE_URL=https://<project>.supabase.co VITE_SUPABASE_PUBLISHABLE_KEY=<publishable key> npm run dev
```

In the Supabase dashboard, under **Authentication > URL Configuration**, add `http://localhost:5173` and `voxwell://auth/callback` (the desktop app's sign-in link) to the redirect URLs. For "Continue with Google", enable the Google provider there with your Google OAuth client.

Accounts only control who can open the app. Voices, audio and models stay on your machine.

<br/>

## <img src="docs/readme/icons/layers.svg" width="24" height="24" alt="" /> Tech stack

**Backend**<br/>
<a href="https://www.python.org"><img alt="Python 3.11" src="docs/readme/badges/python-3-11.svg" /></a>
<a href="https://fastapi.tiangolo.com"><img alt="FastAPI" src="docs/readme/badges/fastapi.svg" /></a>
<a href="https://pytorch.org"><img alt="PyTorch" src="docs/readme/badges/pytorch.svg" /></a>
<a href="https://huggingface.co"><img alt="Hugging Face" src="docs/readme/badges/hugging-face.svg" /></a>
<a href="https://docs.astral.sh/uv/"><img alt="uv" src="docs/readme/badges/uv.svg" /></a>
<a href="https://ffmpeg.org"><img alt="FFmpeg" src="docs/readme/badges/ffmpeg.svg" /></a>

**App**<br/>
<a href="https://react.dev"><img alt="React 19" src="docs/readme/badges/react-19.svg" /></a>
<a href="https://www.typescriptlang.org"><img alt="TypeScript 5" src="docs/readme/badges/typescript-5.svg" /></a>
<a href="https://vite.dev"><img alt="Vite 6" src="docs/readme/badges/vite-6.svg" /></a>
<a href="https://tailwindcss.com"><img alt="Tailwind CSS 4" src="docs/readme/badges/tailwind-css-4.svg" /></a>
<a href="https://ui.shadcn.com"><img alt="shadcn/ui" src="docs/readme/badges/shadcn-ui.svg" /></a>
<a href="https://www.electronjs.org"><img alt="Electron 33" src="docs/readme/badges/electron-33.svg" /></a>
<a href="https://supabase.com"><img alt="Supabase (optional)" src="docs/readme/badges/supabase-optional.svg" /></a>

The job loader, task rows, page search, prompt menu, approval card, agent tool chips and on/off switches are adapted from [Beautiful UI](https://beautifului.dev) (MIT, Shane Levine).

**CI**<br/>
<a href="https://github.com/features/actions"><img alt="GitHub Actions" src="docs/readme/badges/github-actions.svg" /></a>
Backend tests on Ubuntu, Windows and macOS, plus a frontend typecheck and build, on every pull request and every push to `main`.

<br/>

## <img src="docs/readme/icons/user.svg" width="24" height="24" alt="" /> Author

**Alex Mieses** · [GitHub](https://github.com/Troy2727)

Alex builds Voxwell end to end: the choice of voice models, the FastAPI backend, the React and Electron app, and the integrations that let AI assistants use it. Voxwell exists so that a complete voice studio can run on your own machine, with no cloud service, no per-minute billing and no uploads.

Before software, Alex spent about ten years in cybersecurity, and Voxwell is built that way. The server only listens on your own computer. The optional phone gateway and phone access are the only parts that can ever be reached from elsewhere: the gateway rejects any request without a valid Twilio signature, and phone access accepts only your own Tailscale account, through the Voxwell website. A test fails the build if a dependency's license ever stops allowing commercial use.

<br/>

## <img src="docs/readme/icons/git-pull-request.svg" width="24" height="24" alt="" /> Contributing

Read [`CONTRIBUTING.md`](CONTRIBUTING.md) first. In short: one folder per feature, heavy imports inside functions so the app starts fast, a CLI command and MCP tool for every user-facing feature, and only permissively licensed code and models. Never copy from GPL or AGPL projects.

<details>
<summary><b>Repository layout</b></summary>

```
voxwell/
├── backend/
│   ├── voxwell/
│   │   ├── main.py              # FastAPI app: mounts every feature at /api/<feature>/
│   │   ├── cli.py               # the `voxwell` command (no arguments: start the server)
│   │   └── features/<feature>/  # one folder per feature: router.py, its logic, LICENSES.md
│   └── tests/                   # pytest, incl. the dependency license check
│
├── app/
│   ├── src/
│   │   ├── features/<feature>/  # Page.tsx for each backend feature
│   │   ├── components/          # shared page pieces (some adapted from Beautiful UI) + ui/ (shadcn/ui, ElevenLabs UI)
│   │   └── auth/                # optional Supabase sign-in
│   └── electron/                # desktop shell: starts the backend, handles sign-in links
│
├── skills/voxwell/              # agent skill for Claude Code and Codex
├── docs/                        # logo, brand lockups, README diagrams, icons and screenshots
└── CONTRIBUTING.md
```

</details>

<br/>

## <img src="docs/readme/icons/scale.svg" width="24" height="24" alt="" /> License

[MIT](LICENSE). Each model keeps its own license; see [Models and licenses](#-models-and-licenses).

<br/>

<div align="center">

<b>Built with FastAPI, React 19 and open models that never leave your machine.</b>

<br/><br/>

<img src="docs/logo.svg" alt="Voxwell" width="96" />

</div>
