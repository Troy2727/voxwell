"""Engine calls must match the installed model libraries' real signatures.

Feature tests mock the engines entirely, so a wrong keyword (e.g. a parameter that only exists
in an unreleased version) would only surface on first real use. These tests replace the model
classes with autospecs, which raise TypeError on any call the real API would reject.
"""

from pathlib import Path
from unittest import mock

import pytest


def test_chatterbox_calls_match_installed_api(monkeypatch):
    mtl = pytest.importorskip("chatterbox.mtl_tts")
    import numpy as np

    from voxwell.features.voice_cloning import engine

    import huggingface_hub

    model = mock.create_autospec(mtl.ChatterboxMultilingualTTS, instance=True)
    model.sr = 24000
    model.generate.return_value = np.zeros(10, dtype="float32")
    loader = mock.create_autospec(mtl.ChatterboxMultilingualTTS.from_local, return_value=model)
    monkeypatch.setattr(mtl.ChatterboxMultilingualTTS, "from_local", loader)
    download = mock.create_autospec(huggingface_hub.snapshot_download, return_value="folder")
    monkeypatch.setattr(huggingface_hub, "snapshot_download", download)
    monkeypatch.setattr(engine, "_model", None)
    monkeypatch.setattr(engine, "_pick_device", lambda: "cpu")

    assert engine.synthesize("Hello", "en", Path("ref.wav"))[:4] == b"RIFF"
    loader.assert_called_once_with("folder", "cpu")
    # Japanese is excluded on purpose (its dependency is GPL-3.0; see engine.LANGUAGES).
    assert engine.LANGUAGES.keys() == mtl.SUPPORTED_LANGUAGES.keys() - {"ja"}


def test_v3_download_is_the_package_file_list_with_v3_for_v2():
    # The engine downloads Multilingual itself (V3 in place of the V2 0.1.6 asks for): every other
    # file must be the ones the installed package downloads, and its loader must read V2 by name.
    mtl = pytest.importorskip("chatterbox.mtl_tts")
    import ast
    import inspect
    import re

    from voxwell.features.voice_cloning import engine

    pretrained = inspect.getsource(mtl.ChatterboxMultilingualTTS.from_pretrained)
    package_files = ast.literal_eval(re.search(r"allow_patterns=(\[[^\]]*\])", pretrained)[1])
    assert engine.MULTILINGUAL_FILES == [engine.MULTILINGUAL_T3 if f == engine.PACKAGE_T3 else f for f in package_files]
    assert f'REPO_ID = "{engine.MULTILINGUAL_REPO}"' in inspect.getsource(mtl)
    local = inspect.getsource(mtl.ChatterboxMultilingualTTS.from_local)
    assert f'load_safetensors(ckpt_dir / "{engine.PACKAGE_T3}")' in local
    for name in re.findall(r'ckpt_dir / "([^"]+)"', local):
        assert name == engine.PACKAGE_T3 or name in engine.MULTILINGUAL_FILES, f"from_local reads {name}, which isn't downloaded"


def test_v3_checkpoint_is_read_in_place_of_v2():
    from types import SimpleNamespace

    from voxwell.features.voice_cloning import engine

    read = []
    original = lambda path, *a, **k: read.append(Path(path).name)  # noqa: E731
    module = SimpleNamespace(load_safetensors=original)
    with engine._read_v3_checkpoint(module):
        module.load_safetensors(Path("ckpt") / engine.PACKAGE_T3)
        module.load_safetensors(Path("ckpt") / "other.safetensors")
    assert read == [engine.MULTILINGUAL_T3, "other.safetensors"]
    assert module.load_safetensors is original  # restored afterwards


def test_chatterbox_watermarker_imports():
    pytest.importorskip("chatterbox.mtl_tts")
    import perth

    # perth swallows its ImportError and sets this to None; Chatterbox then fails at load time.
    assert perth.PerthImplicitWatermarker is not None


def test_chatterbox_checkpoints_load_without_cuda(monkeypatch):
    torch = pytest.importorskip("torch")
    from voxwell.features.voice_cloning import engine

    calls = []
    monkeypatch.setattr(torch, "load", lambda *a, **k: calls.append(k))
    before = torch.load
    with engine._torch_load_to_cpu():
        torch.load("ve.pt", weights_only=True)  # how chatterbox 0.1.6 calls it
        torch.load("conds.pt", map_location="cuda")  # explicit choices are kept
    assert calls == [{"weights_only": True, "map_location": "cpu"}, {"map_location": "cuda"}]
    assert torch.load is before  # restored afterwards


def test_tail_limit_stops_speech_shortly_after_the_text_ends():
    torch = pytest.importorskip("torch")
    from voxwell.features.voice_cloning import engine

    class Analyzer:  # the parts of AlignmentStreamAnalyzer the limit uses
        def __init__(self):
            self.completed_at, self.curr_frame_pos, self.eos_idx = None, 0, 2

        def step(self, logits, next_token=None):
            self.curr_frame_pos += 1
            return logits

    engine._limit_tail(Analyzer)
    engine._limit_tail(Analyzer)  # applying it twice must not stack
    a = Analyzer()
    picks = []
    for frame in range(100):
        if frame == 40:
            a.completed_at = a.curr_frame_pos  # attention reached the end of the text
        picks.append(int(a.step(torch.zeros(1, 4)).argmax()))
    stop_frames = [f for f, tok in enumerate(picks) if tok == a.eos_idx]
    assert stop_frames[0] == 40 + engine.TAIL_FRAMES  # never earlier: the last word must survive
    assert all(tok == 0 for tok in picks[:stop_frames[0]])


def test_tail_limit_matches_installed_analyzer():
    asa = pytest.importorskip("chatterbox.models.t3.inference.alignment_stream_analyzer")
    t3 = pytest.importorskip("chatterbox.models.t3.t3")
    import inspect

    cls = asa.AlignmentStreamAnalyzer
    assert list(inspect.signature(cls.step).parameters)[:3] == ["self", "logits", "next_token"]
    init = inspect.getsource(cls.__init__)
    for field in ("self.completed_at", "self.curr_frame_pos", "self.eos_idx", "self.alignment", "self.complete", "self.generated_tokens"):
        assert field in init, f"chatterbox renamed {field}; update engine._limit_tail"
    # engine._finish_short_text_step repeats the end of step() for texts of 5 tokens or fewer.
    # If Chatterbox fixes or changes that check, review the copy.
    # The module's source: cls.step may already be engine's wrapper once the model has loaded.
    assert "A[self.completed_at:, :-5].max(dim=1)" in inspect.getsource(asa)
    # Chatterbox builds the analyzer (and so the limit) only for the multilingual model, the one we use.
    assert "is_multilingual" in inspect.getsource(t3.T3.inference)


@pytest.mark.parametrize("text_tokens", [3, 5])
def test_short_text_finishes_instead_of_crashing(text_tokens):
    # A one-word text ("Two." between pause tags) is 5 tokens or fewer. Chatterbox 0.1.6's
    # repetition check then takes max() over an empty slice and raised IndexError mid-generation.
    torch = pytest.importorskip("torch")
    asa = pytest.importorskip("chatterbox.models.t3.inference.alignment_stream_analyzer")
    from voxwell.features.voice_cloning import engine

    class Analyzer(asa.AlignmentStreamAnalyzer):  # a subclass, so the real class stays unpatched
        pass

    engine._limit_tail(Analyzer)
    a = Analyzer.__new__(Analyzer)  # __init__ needs the model; set the state it would
    i, j = 2, 2 + text_tokens
    a.text_tokens_slice, a.eos_idx = (i, j), 0
    a.alignment = torch.zeros(0, j - i)
    a.curr_frame_pos = a.text_position = 0
    a.started, a.started_at, a.complete, a.completed_at = False, None, False, None
    a.generated_tokens = []

    def attend_to_last_text_token(rows, width):
        attn = torch.zeros(rows, width)
        attn[:, j - 1] = 1.0
        return [attn] * len(asa.LLAMA_ALIGNED_HEADS)

    picks = []
    for frame in range(60):
        # The first chunk holds the prompt (T0 rows); later ones are one row each, as with KV-caching.
        a.last_aligned_attns = attend_to_last_text_token(j + 4, j + 4) if frame == 0 else attend_to_last_text_token(1, j + 4 + frame)
        picks.append(int(a.step(torch.zeros(1, 8), next_token=torch.tensor([[10 + frame]])).argmax()))
    assert a.curr_frame_pos == 60
    assert a.eos_idx in picks[: a.completed_at + engine.TAIL_FRAMES + 2]  # it still stops


def test_faster_whisper_calls_match_installed_api(monkeypatch, tmp_path):
    fw = pytest.importorskip("faster_whisper")
    from voxwell.features.dictation import engine

    whisper = mock.create_autospec(fw.WhisperModel)
    segment = mock.Mock(start=0.0, end=1.0, text=" hello ")
    whisper.return_value.transcribe.return_value = (iter([segment]), mock.Mock(language="en"))
    monkeypatch.setattr(fw, "WhisperModel", whisper)
    monkeypatch.setattr(engine, "_model", None)

    transcript = engine.transcribe(tmp_path / "clip.wav", "en")
    assert (transcript.text, transcript.language) == ("hello", "en")

    whisper.return_value.transcribe.return_value = (iter([segment]), mock.Mock(language="en"))
    engine.transcribe(tmp_path / "clip.wav", "en", speech_only=True)
    assert whisper.return_value.transcribe.call_args.kwargs["vad_filter"] is True

    from voxwell.features.pronunciation import store

    store.add_entry("en", "Voxwell", "vox well")  # known words go in as `hotwords`
    whisper.return_value.transcribe.return_value = (iter([segment]), mock.Mock(language="en"))
    engine.transcribe(tmp_path / "clip.wav", "en")
    assert whisper.return_value.transcribe.call_args.kwargs["hotwords"] == "Voxwell"

    word = mock.Mock(start=0.0, end=0.5, word=" hello")
    segment = mock.Mock(start=0.0, end=1.0, words=[word])
    whisper.return_value.transcribe.return_value = (iter([segment]), mock.Mock(language="en"))
    timings = engine.transcribe_words(tmp_path / "clip.wav", "en")
    assert [(w.start, w.end, w.text) for w in timings.words] == [(0.0, 0.5, "hello")]


def test_bundled_speech_detection_hears_nothing_in_silence_or_noise():
    vad = pytest.importorskip("faster_whisper.vad")
    import numpy as np

    noise = np.random.default_rng(7).normal(0, 0.1, 16000 * 3).astype(np.float32)
    for audio in (np.zeros(16000 * 3, dtype=np.float32), noise):
        assert vad.get_speech_timestamps(audio, vad.VadOptions()) == []


def test_translation_source_languages_match_installed_whisper():
    tokenizer = pytest.importorskip("faster_whisper.tokenizer")
    from voxwell.features.translation import pipeline

    assert pipeline.WHISPER_LANGUAGES == set(tokenizer._LANGUAGE_CODES)


def test_m2m100_calls_match_installed_api(monkeypatch):
    transformers = pytest.importorskip("transformers")
    from voxwell.features.dubbing import translate

    tok = mock.create_autospec(transformers.M2M100Tokenizer, instance=True)
    tok.return_value = mock.Mock(**{"to.return_value": {"input_ids": [[1]]}})
    tok.get_lang_id.return_value = 7
    tok.batch_decode.return_value = ["hola"]
    model = mock.create_autospec(transformers.M2M100ForConditionalGeneration, instance=True)
    monkeypatch.setattr(translate, "_cache", {"tok": tok, "model": model, "device": "cpu"})

    assert translate.translate(["hello"], "en", "es") == ["hola"]


def test_sherpa_onnx_diarization_calls_match_installed_api(monkeypatch, tmp_path):
    sherpa = pytest.importorskip("sherpa_onnx")
    import numpy as np
    from faster_whisper import audio as fw_audio

    from voxwell.features.transcription import diarization

    (tmp_path / "seg.onnx").write_bytes(b"x")
    (tmp_path / "emb.onnx").write_bytes(b"x")
    monkeypatch.setattr(diarization, "model_paths", lambda: (tmp_path / "seg.onnx", tmp_path / "emb.onnx"))
    monkeypatch.setattr(fw_audio, "decode_audio", lambda path, sampling_rate: np.zeros(16000, dtype="float32"))

    segment = mock.Mock(start=0.0, end=1.0, speaker=3)
    diarizer = mock.Mock(sample_rate=16000)
    diarizer.process.return_value.sort_by_start_time.return_value = [segment]
    configs = []

    def make(config):  # the config is the real class, so a wrong keyword fails here, as it would at runtime
        assert config.validate()
        configs.append(config)
        return diarizer

    real = sherpa.OfflineSpeakerDiarization
    monkeypatch.setattr(sherpa, "OfflineSpeakerDiarization", make)
    turns = diarization.diarize(tmp_path / "clip.wav", num_speakers=2)
    assert turns == [diarization.Turn(0.0, 1.0, 3)] and configs[0].clustering.num_clusters == 2
    callback = diarizer.process.call_args.kwargs["callback"]
    assert callback(1, 4) == 0  # sherpa-onnx keeps going when the callback returns 0
    diarization.diarize(tmp_path / "clip.wav")
    assert configs[1].clustering.num_clusters == -1  # detect the number of speakers
    # The Python wrapper exposes the calls we make: process(samples, callback=...) and the result's sorting.
    assert "callback" in real.process.__doc__ and "samples" in real.process.__doc__
    assert hasattr(sherpa.OfflineSpeakerDiarizationResult, "sort_by_start_time")


def test_chatterbox_diffusers_imports_still_exist():
    """chatterbox-tts 0.1.6 pins diffusers==0.29.0 but runs on the newer one we override it with
    (for Stable Audio; see pyproject.toml). Newer diffusers releases removed some of these names,
    so a bump that drops one must fail here instead of when a user first clones a voice."""
    pytest.importorskip("diffusers")
    from diffusers.models.activations import get_activation
    from diffusers.models.attention import GEGLU, GELU, AdaLayerNorm, AdaLayerNormZero, ApproximateGELU
    from diffusers.models.attention_processor import Attention
    from diffusers.models.lora import LoRACompatibleLinear
    from diffusers.utils.torch_utils import maybe_allow_in_graph

    assert all([get_activation, GEGLU, GELU, AdaLayerNorm, AdaLayerNormZero, ApproximateGELU, Attention,
                LoRACompatibleLinear, maybe_allow_in_graph])
    # The modules that use them import cleanly too.
    pytest.importorskip("chatterbox.mtl_tts")
    import chatterbox.models.s3gen.matcha.decoder  # noqa: F401
    import chatterbox.models.s3gen.matcha.transformer  # noqa: F401


def test_stable_audio_calls_match_installed_api(monkeypatch):
    pytest.importorskip("torch")
    diffusers = pytest.importorskip("diffusers")
    import torch

    from voxwell.features.sound import engine

    pipe = mock.create_autospec(diffusers.StableAudioPipeline, instance=True)
    pipe.vae = mock.Mock(sampling_rate=44100)
    pipe.to.return_value = pipe
    pipe.return_value = mock.Mock(audios=[torch.zeros(2, 44100 * 2)])
    loader = mock.create_autospec(diffusers.StableAudioPipeline.from_pretrained, return_value=pipe)
    monkeypatch.setattr(diffusers.StableAudioPipeline, "from_pretrained", loader)
    monkeypatch.setattr(engine, "_pipeline", None)
    monkeypatch.setattr(engine, "_pick_device", lambda: "cpu")

    assert engine.generate("rain", 1.0, 10, 7, "hf_token")[:4] == b"RIFF"
    assert loader.call_args.kwargs["token"] == "hf_token"


def test_voice_remix_s3gen_calls_match_installed_api():
    """Voice remix drives Chatterbox's S3Gen in steps (embed_ref, tokenizer, flow_inference, then
    hift_inference with S3Gen.inference's trim_fade), so those calls must not drift."""
    s3gen_module = pytest.importorskip("chatterbox.models.s3gen.s3gen")
    vc_module = pytest.importorskip("chatterbox.vc")
    import inspect

    embed = inspect.signature(s3gen_module.S3Token2Mel.embed_ref).parameters
    assert list(embed)[:3] == ["self", "ref_wav", "ref_sr"] and "device" in embed
    flow = inspect.signature(s3gen_module.S3Token2Wav.flow_inference).parameters
    assert list(flow)[:2] == ["self", "speech_tokens"] and {"ref_dict", "finalize"} <= set(flow)
    assert list(inspect.signature(s3gen_module.S3Token2Wav.hift_inference).parameters) == ["self", "speech_feat", "cache_source"]
    # Voice remix repeats what S3Gen.inference does between those two steps.
    assert "self.trim_fade" in inspect.getsource(s3gen_module.S3Token2Wav.inference)
    assert "self.tokenizer" in inspect.getsource(s3gen_module.S3Token2Mel.__init__)
    assert vc_module.ChatterboxVC.DEC_COND_LEN > 0
    assert "self.watermarker" in inspect.getsource(vc_module.ChatterboxVC.__init__)


def test_chatterbox_turbo_calls_match_installed_api(monkeypatch):
    """Cue tags: Turbo is loaded from a token-free snapshot and called with only the voice clip."""
    turbo_module = pytest.importorskip("chatterbox.tts_turbo")
    import inspect

    import huggingface_hub
    import numpy as np

    from voxwell.features.voice_cloning import engine

    Turbo = turbo_module.ChatterboxTurboTTS
    assert "audio_prompt_path" in inspect.signature(Turbo.generate).parameters
    assert list(inspect.signature(Turbo.from_local).parameters) == ["ckpt_dir", "device"]

    model = mock.create_autospec(Turbo, instance=True)
    model.sr = 24000
    model.generate.return_value = np.zeros(10, dtype="float32")
    from_local = mock.create_autospec(Turbo.from_local, return_value=model)
    download = mock.create_autospec(huggingface_hub.snapshot_download, return_value="turbo-folder")
    monkeypatch.setattr(Turbo, "from_local", from_local)
    monkeypatch.setattr(huggingface_hub, "snapshot_download", download)
    monkeypatch.setattr(engine, "_turbo", None)
    monkeypatch.setattr(engine, "_turbo_state", None)
    monkeypatch.setattr(engine, "_pick_device", lambda: "cpu")

    assert engine.synthesize("Hello [laugh]", "en")[:4] == b"RIFF"
    assert download.call_args.kwargs["token"] is False
    assert download.call_args.kwargs["repo_id"] == engine.TURBO_REPO
    model.generate.assert_called_once_with("Hello [laugh]")
    # A skipped line's silence is joined to both models' clips, so it must share their rate.
    assert engine.SAMPLE_RATE == turbo_module.S3GEN_SR == pytest.importorskip("chatterbox.mtl_tts").S3GEN_SR


def test_cue_vocabulary_matches_the_turbo_tokenizer():
    """Runs only where the Turbo files are already downloaded; never downloads them."""
    huggingface_hub = pytest.importorskip("huggingface_hub")
    import json

    from voxwell.features.voice_cloning import cues, engine

    added = huggingface_hub.try_to_load_from_cache(engine.TURBO_REPO, "added_tokens.json")
    if not isinstance(added, str):
        pytest.skip("Chatterbox-Turbo is not downloaded on this machine.")
    with open(added, encoding="utf-8") as f:
        tokens = json.load(f)
    assert {f"[{tag}]" for tag in cues.VOCABULARY} == set(tokens)


def test_chatterbox_models_have_the_parts_free_the_gpu_moves():
    """gpu._move moves t3, s3gen, ve and the conds (which need their own .to) and sets .device."""
    import inspect

    for name, cls in (("chatterbox.mtl_tts", "ChatterboxMultilingualTTS"), ("chatterbox.tts_turbo", "ChatterboxTurboTTS")):
        module = pytest.importorskip(name)
        params = set(inspect.signature(getattr(module, cls).__init__).parameters)
        assert {"t3", "s3gen", "ve", "conds", "device"} <= params, name
        assert callable(getattr(module.Conditionals, "to", None)), name


def test_chat_templates_receive_thinking_off():
    """Qwen3's template thinks aloud unless enable_thinking=False reaches it through apply_chat_template."""
    from tokenizers import Tokenizer, models
    from transformers import PreTrainedTokenizerFast

    from voxwell.features.tools import direction

    tok = PreTrainedTokenizerFast(tokenizer_object=Tokenizer(models.WordLevel({"[UNK]": 0}, unk_token="[UNK]")))
    tok.chat_template = "thinking {{ enable_thinking }}{% for m in messages %} {{ m.content }}{% endfor %}"
    assert direction.chat_prompt(tok, [{"role": "user", "content": "hi"}]) == "thinking False hi"
