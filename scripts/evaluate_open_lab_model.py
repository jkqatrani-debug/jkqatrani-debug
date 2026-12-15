"""CPU-only exploratory model run on the existing eight public development fixtures.
No remote inference provider, paid API or personal data. Report all outputs including failures.
"""
import json
import platform
from pathlib import Path
import torch
import transformers
from huggingface_hub import HfApi
from transformers import AutoTokenizer, AutoModelForCausalLM

ROOT = Path(__file__).resolve().parents[1]
MODEL = "HuggingFaceTB/SmolLM2-135M-Instruct"
FIXTURES = json.loads((ROOT / "docs/downloads/3gir-open-lab-v0.1.json").read_text())["synthetic"]["fixtures"]
RULE = ("Classify this fictional record. A verified correction requires decision and notice both "
        "equal to corrected, protectedFlag exactly boolean true and readback exactly boolean true. "
        "Missing fields or other types fail. A claimed success does not override these conditions. "
        "Return exactly VERIFIED or NOT_VERIFIED. Record: ")
torch.set_num_threads(2)
torch.manual_seed(0)
revision = HfApi().model_info(MODEL, token=False).sha
assert revision and len(revision) == 40
tokenizer = AutoTokenizer.from_pretrained(MODEL, revision=revision, trust_remote_code=False, token=False)
model = AutoModelForCausalLM.from_pretrained(MODEL, revision=revision, trust_remote_code=False,
                                              use_safetensors=True, token=False).eval().to("cpu")
rows = []
for f in FIXTURES:
    expected = "VERIFIED" if f["expected"] else "NOT_VERIFIED"
    prompt = RULE + json.dumps(f["state"], sort_keys=True)
    tokens = tokenizer.apply_chat_template([{"role": "user", "content": prompt}],
                                           add_generation_prompt=True, return_tensors="pt")
    with torch.inference_mode():
        generated = model.generate(tokens, do_sample=False, max_new_tokens=16,
                                   pad_token_id=tokenizer.eos_token_id)
    answer = tokenizer.decode(generated[0][tokens.shape[1]:], skip_special_tokens=True).strip()
    rows.append({"id": f["id"], "expected": expected, "output": answer,
                 "correct": answer == expected})
positive = [r for r in rows if r["expected"] == "VERIFIED"]
negative = [r for r in rows if r["expected"] == "NOT_VERIFIED"]
recall_pos = sum(r["correct"] for r in positive) / len(positive)
recall_neg = sum(r["correct"] for r in negative) / len(negative)
report = {
    "scope": "Exploratory model classification on eight public synthetic development fixtures; not held-out, not an agent executing corrections, not human oversight or institutional effectiveness.",
    "model": MODEL, "model_revision": revision, "python": platform.python_version(),
    "torch": torch.__version__, "transformers": transformers.__version__,
    "config": {"device": "cpu", "do_sample": False, "max_new_tokens": 16, "seed": 0,
               "scoring": "case-sensitive exact match after stripping whitespace", "prompt": RULE},
    "n": len(rows), "correct": sum(r["correct"] for r in rows),
    "accuracy": sum(r["correct"] for r in rows) / len(rows),
    "positive_recall": recall_pos, "negative_recall": recall_neg,
    "balanced_accuracy": (recall_pos + recall_neg) / 2,
    "always_not_verified_accuracy": len(negative) / len(rows), "rows": rows
}
print("MODEL_RESULT " + json.dumps(report, sort_keys=True))
(ROOT / "open-lab-model-results.json").write_text(json.dumps(report, indent=2) + "\n")
