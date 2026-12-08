import json
import math

import pytest
import torch
from safetensors.torch import save_file

from voxwell.features.tools import qwen3

# A tiny Qwen3 checkpoint, its tensors filled by a formula so no download is needed.
CONFIG = {
    "model_type": "qwen3", "hidden_size": 32, "intermediate_size": 64, "num_hidden_layers": 2, "num_attention_heads": 4,
    "num_key_value_heads": 2, "head_dim": 8, "vocab_size": 50, "max_position_embeddings": 64,
    "rms_norm_eps": 1e-6, "rope_theta": 1000000, "tie_word_embeddings": True, "attention_bias": False,
}
# The tensor names in a Qwen3 checkpoint (transformers 5.27's Qwen3ForCausalLM.state_dict()).
LAYER = ["input_layernorm", "mlp.down_proj", "mlp.gate_proj", "mlp.up_proj", "post_attention_layernorm",
         "self_attn.k_norm", "self_attn.k_proj", "self_attn.o_proj", "self_attn.q_norm", "self_attn.q_proj", "self_attn.v_proj"]
NAMES = sorted(["model.embed_tokens.weight", "model.norm.weight"]
               + [f"model.layers.{i}.{m}.weight" for i in range(2) for m in LAYER])
# transformers 5.27's own Qwen3ForCausalLM on this checkpoint, for input ids [1, 5, 9, 14, 20, 33]:
# the last position's first 8 logits and every position's top token.
REFERENCE_LAST8 = [-0.01184, -0.02486, -0.02533, -0.01301, 0.00587, 0.02179, 0.02671, 0.01815]
REFERENCE_ARGMAX = [40, 49, 28, 49, 45, 49]


def _shape(name: str) -> tuple[int, ...]:
    h, kv = CONFIG["hidden_size"], CONFIG["num_key_value_heads"] * CONFIG["head_dim"]
    shapes = {"embed_tokens": (CONFIG["vocab_size"], h), "down_proj": (h, CONFIG["intermediate_size"]),
              "gate_proj": (CONFIG["intermediate_size"], h), "up_proj": (CONFIG["intermediate_size"], h),
              "k_norm": (CONFIG["head_dim"],), "q_norm": (CONFIG["head_dim"],), "k_proj": (kv, h), "v_proj": (kv, h),
              "q_proj": (h, h), "o_proj": (h, h)}
    return next((s for key, s in shapes.items() if f".{key}." in name), (h,))  # the rest are hidden-size norms


@pytest.fixture
def checkpoint(tmp_path):
    state = {}
    for i, name in enumerate(NAMES):
        shape = _shape(name)
        state[name] = (0.2 * torch.sin(0.37 * torch.arange(math.prod(shape), dtype=torch.float32) + i)).reshape(shape)
    save_file(state, tmp_path / "model.safetensors", metadata={"format": "pt"})
    (tmp_path / "config.json").write_text(json.dumps(CONFIG), encoding="utf-8")
    return tmp_path


def test_qwen3_matches_transformers_own_qwen3(checkpoint):
    config = qwen3.config_from(json.loads((checkpoint / "config.json").read_text(encoding="utf-8")))
    model, info = qwen3.Qwen3ForCausalLM.from_pretrained(checkpoint, config=config, torch_dtype=torch.float32, output_loading_info=True)
    assert not any(info.values())  # every checkpoint tensor has its module, and nothing was left at random
    with torch.no_grad():
        logits = model.eval()(torch.tensor([[1, 5, 9, 14, 20, 33]])).logits[0]
    assert logits[-1, :8].tolist() == pytest.approx(REFERENCE_LAST8, abs=1e-5)
    assert logits.argmax(-1).tolist() == REFERENCE_ARGMAX


def test_qwen3_layouts_it_cannot_build_are_refused():
    with pytest.raises(ValueError):
        qwen3.config_from({**CONFIG, "head_dim": 16})
    with pytest.raises(ValueError):
        qwen3.config_from({**CONFIG, "attention_bias": True})


def test_direction_loads_qwen3_models_with_voxwells_loader(checkpoint, monkeypatch):
    import transformers

    from voxwell.features.tools import direction

    monkeypatch.setenv("VOXWELL_LLM_MODEL", str(checkpoint))
    monkeypatch.setattr(transformers.AutoTokenizer, "from_pretrained", lambda name: "tokenizer")
    monkeypatch.setattr(direction, "_model", None)
    monkeypatch.setattr(direction, "_tokenizer", None)
    model, tokenizer = direction._load()
    assert isinstance(model, qwen3.Qwen3ForCausalLM) and tokenizer == "tokenizer"
