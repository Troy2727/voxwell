"""Qwen3 language models (Apache-2.0) on the transformers release Voxwell pins.

transformers learned Qwen3 in 4.51, but chatterbox-tts holds Voxwell at 4.46.3. Qwen3's network is
Qwen2's with three changes, so this builds it from transformers' own Qwen2 classes:
- no bias on the query, key and value projections;
- an RMSNorm over each attention head's query and key, before the rotary position embedding;
- head_dim from the config (equal to hidden_size / num_attention_heads in the models this accepts).
Every Qwen2 attention variant (eager, SDPA, flash) projects, then splits into heads, then applies
the rotary embedding, so a forward hook on each projection adds the norm in the right place. The
checkpoint's tensor names then match these modules exactly. tests/features/test_qwen3.py checks the
logits against transformers' own Qwen3.
"""

from torch import nn
from transformers import Qwen2Config, Qwen2ForCausalLM
from transformers.models.qwen2.modeling_qwen2 import Qwen2RMSNorm


def config_from(raw: dict) -> Qwen2Config:
    """A Qwen2 config for a Qwen3 checkpoint's config.json contents."""
    config = Qwen2Config(**{k: v for k, v in raw.items() if k != "model_type"})
    if config.head_dim * config.num_attention_heads != config.hidden_size or config.attention_bias:
        raise ValueError("This Qwen3 model's layout is not supported.")
    return config


def _norm_each_head(norm: Qwen2RMSNorm, head_dim: int):
    def hook(module, args, out):
        return norm(out.unflatten(-1, (-1, head_dim))).flatten(-2)

    return hook


class Qwen3ForCausalLM(Qwen2ForCausalLM):
    def __init__(self, config: Qwen2Config):
        super().__init__(config)
        d = config.head_dim
        for layer in self.model.layers:
            attn = layer.self_attn
            attn.q_proj = nn.Linear(config.hidden_size, config.num_attention_heads * d, bias=False)
            attn.k_proj = nn.Linear(config.hidden_size, config.num_key_value_heads * d, bias=False)
            attn.v_proj = nn.Linear(config.hidden_size, config.num_key_value_heads * d, bias=False)
            attn.q_norm = Qwen2RMSNorm(d, eps=config.rms_norm_eps)
            attn.k_norm = Qwen2RMSNorm(d, eps=config.rms_norm_eps)
            attn.q_proj.register_forward_hook(_norm_each_head(attn.q_norm, d))
            attn.k_proj.register_forward_hook(_norm_each_head(attn.k_norm, d))
