import type { ComponentType } from 'react';
import {
  AudioLines, AudioWaveform, BookOpen, Bot, FileText, FolderOpen, Languages, Layers, LayoutGrid, Library,
  type LucideIcon, MessageCircle, MessagesSquare, Mic, Music, Plug, Shuffle, Speech, SpellCheck, Volume2, Wand2, Wrench,
} from 'lucide-react';
import AgentsPage from './agents/Page';
import AudioEffectsPage from './audio_effects/Page';
import AudiobookPage from './audiobook/Page';
import BatchPage from './batch/Page';
import DictationPage from './dictation/Page';
import DiscussPage from './discuss/Page';
import DubbingPage from './dubbing/Page';
import GalleryPage from './gallery/Page';
import IntegrationsPage from './integrations/Page';
import MusicPage from './music/Page';
import ProjectsPage from './projects/Page';
import SoundPage from './sound/Page';
import PronunciationPage from './pronunciation/Page';
import StoriesPage from './stories/Page';
import ToolsPage from './tools/Page';
import TranscriptionPage from './transcription/Page';
import TranslationPage from './translation/Page';
import VoiceCloningPage from './voice_cloning/Page';
import VoiceDesignPage from './voice_design/Page';
import VoiceRemixPage from './voice_remix/Page';
import VoicesPage from './voices/Page';

export interface FeatureEntry {
  id: string;
  title: string;
  group: 'Create' | 'Voices' | 'Dub & transcribe' | 'More';
  icon: LucideIcon;
  Page: ComponentType;
}

export const FEATURES: FeatureEntry[] = [
  { id: 'voice_cloning', title: 'Voice cloning', group: 'Create', icon: AudioLines, Page: VoiceCloningPage },
  { id: 'voice_design', title: 'Voice design', group: 'Create', icon: Wand2, Page: VoiceDesignPage },
  { id: 'voice_remix', title: 'Voice remix', group: 'Voices', icon: Shuffle, Page: VoiceRemixPage },
  { id: 'voices', title: 'Saved voices', group: 'Voices', icon: Library, Page: VoicesPage },
  { id: 'gallery', title: 'Gallery', group: 'Voices', icon: LayoutGrid, Page: GalleryPage },
  { id: 'sound', title: 'Sound effects', group: 'Create', icon: Volume2, Page: SoundPage },
  { id: 'music', title: 'Music', group: 'Create', icon: Music, Page: MusicPage },
  { id: 'stories', title: 'Stories', group: 'Create', icon: MessagesSquare, Page: StoriesPage },
  { id: 'audiobook', title: 'Audiobook', group: 'Create', icon: BookOpen, Page: AudiobookPage },
  { id: 'dubbing', title: 'Dubbing', group: 'Dub & transcribe', icon: Languages, Page: DubbingPage },
  { id: 'batch', title: 'Batch dub', group: 'Dub & transcribe', icon: Layers, Page: BatchPage },
  { id: 'dictation', title: 'Dictation', group: 'Dub & transcribe', icon: Mic, Page: DictationPage },
  { id: 'transcription', title: 'Transcribe', group: 'Dub & transcribe', icon: FileText, Page: TranscriptionPage },
  { id: 'translation', title: 'Live translation', group: 'Dub & transcribe', icon: Speech, Page: TranslationPage },
  { id: 'tools', title: 'Tools', group: 'More', icon: Wrench, Page: ToolsPage },
  { id: 'agents', title: 'Voice agents', group: 'More', icon: Bot, Page: AgentsPage },
  { id: 'discuss', title: 'Discuss', group: 'More', icon: MessageCircle, Page: DiscussPage },
  { id: 'integrations', title: 'Integrations', group: 'More', icon: Plug, Page: IntegrationsPage },
  { id: 'audio_effects', title: 'Audio effects', group: 'Create', icon: AudioWaveform, Page: AudioEffectsPage },
  { id: 'pronunciation', title: 'Pronunciation', group: 'Voices', icon: SpellCheck, Page: PronunciationPage },
  { id: 'projects', title: 'Projects', group: 'More', icon: FolderOpen, Page: ProjectsPage },
];
