# Tools: licenses

| Component | Link | Code license | Weights license |
|---|---|---|---|
| HTDemucs (voice isolation). `htdemucs.py` is Voxwell's own implementation of the network, written from the Demucs paper and code; it loads Meta's published `htdemucs` weights (`955717e8-8726e21a.th`, SHA-256 pinned in `isolation.py`) | https://github.com/facebookresearch/demucs | MIT (Demucs, Copyright (c) Meta Platforms, Inc. and affiliates); Voxwell's implementation is MIT | MIT (released with Demucs) |
| Chatterbox VC (voice conversion; `s3gen.safetensors` + `conds.pt` from ResembleAI/chatterbox) | https://github.com/resemble-ai/chatterbox | MIT | MIT |
| Qwen3-1.7B (AI direction; override with `VOXWELL_LLM_MODEL`) | https://huggingface.co/Qwen/Qwen3-1.7B | Apache-2.0 (transformers); `qwen3.py`, which builds Qwen3 from transformers' Qwen2 classes, is Voxwell's own (MIT) | Apache-2.0. Do not switch to Qwen2.5-3B: its weights are not Apache-2.0. |
| ffmpeg / ffprobe (Fit length, File info, AI direction pace) | https://ffmpeg.org | Not bundled; run from the user's PATH, like dubbing. | n/a |

Compare voices uses the voice cloning model (`../voice_cloning/LICENSES.md`).
