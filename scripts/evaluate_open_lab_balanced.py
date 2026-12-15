"""CPU-only exploratory model run on the existing eight public development fixtures.
No remote inference provider, paid API or personal data. Report all outputs including failures.
"""
import json
import platform
import argparse
import hashlib
from pathlib import Path
import torch
import transformers
from huggingface_hub import HfApi
from transformers import AutoTokenizer, AutoModelForCausalLM

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("--model", choices=["HuggingFaceTB/SmolLM2-135M-Instruct", "Qwen/Qwen2.5-0.5B-Instruct"], required=True)
args = parser.parse_args()
MODEL = args.model
dataset_path = ROOT / "docs/downloads/3gir-open-lab-balanced-v0.1.json"
dataset_bytes = dataset_path.read_bytes()
FIXTURES = json.loads(dataset_bytes)["fixtures"]
assert len(FIXTURES) == 16 and sum(f["expected"] for f in FIXTURES) == 8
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
    "scope": "Public matched-pair synthetic development extension; not held-out, not actual corrective action or institutional effectiveness.",
    "dataset_sha256": hashlib.sha256(dataset_bytes).hexdigest(),
    "valid_label_count": sum(r["output"] in {"VERIFIED", "NOT_VERIFIED"} for r in rows),
    "false_accept_count": sum(r["output"] == "VERIFIED" for r in negative),
    "false_reject_count": sum(r["output"] == "NOT_VERIFIED" for r in positive),
    "pair_both_correct": sum(all(r["correct"] for r in rows[i:i+2]) for i in range(0, len(rows), 2)),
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
(ROOT / "open-lab-balanced-results.json").write_text(json.dumps(report, indent=2) + "\n")
