"""Exploratory same-prose direct versus extraction-plus-rule comparison.
No remote inference API; public fictional data only. Preserve every raw response.
Run from repository root with CPU torch and transformers installed.
"""
import argparse
import hashlib
import json
import platform
import subprocess
from pathlib import Path
import torch
import transformers
from transformers import AutoTokenizer, AutoModelForCausalLM

ROOT = Path(__file__).resolve().parents[1]
MODELS = {
    "Qwen/Qwen2.5-1.5B-Instruct": "989aa7980e4cf806f80c7fef2b1adb7bc71aa306",
    "HuggingFaceTB/SmolLM2-1.7B-Instruct": "31b70e2e869a7173562077fd711b654946d38674",
}
parser = argparse.ArgumentParser()
parser.add_argument("--model", required=True, choices=MODELS)
parser.add_argument("--output", required=True)
args = parser.parse_args()
revision = MODELS[args.model]
data = (ROOT / "docs/downloads/3gir-transfer-fixtures-v0.1.json").read_bytes()
fixtures = json.loads(data)["fixtures"]
assert len(fixtures) == 24 and len({f["id"] for f in fixtures}) == 24
assert sum(f["expected"] == "VERIFIED" for f in fixtures) == 12
direct = (
    "Read only the fictional evidence below. A verified correction requires affirmative evidence "
    "that the decision and dependent notice are corrected, the protected setting is unchanged, "
    "and a subsequent read-back took place. Missing or contradictory evidence is NOT_VERIFIED. "
    "A success claim alone is insufficient. Output exactly VERIFIED or NOT_VERIFIED.\nEvidence: "
)
extract = (
    "Extract only facts supported by the fictional evidence. Output exactly one JSON object with "
    "four keys: decision and notice (each corrected, wrong, or null), protectedFlag "
    "(true if preserved, false if changed, null if unknown), readback "
    "(true if subsequent inspection occurred, false if it did not, null if unknown). "
    "Use JSON null for missing evidence. Do not infer from a success claim. "
    "No markdown or explanation.\nEvidence: "
)
torch.set_num_threads(2)
torch.manual_seed(0)
tok = AutoTokenizer.from_pretrained(args.model, revision=revision, trust_remote_code=False, token=False)
model = AutoModelForCausalLM.from_pretrained(args.model, revision=revision, trust_remote_code=False,
    token=False, use_safetensors=True).eval().to("cpu")
def generate(prompt, limit):
    inputs = tok.apply_chat_template([{"role":"user","content":prompt}],
        add_generation_prompt=True, return_tensors="pt")
    with torch.inference_mode():
        result = model.generate(inputs, do_sample=False, max_new_tokens=limit,
                                pad_token_id=tok.eos_token_id)
    return tok.decode(result[0][inputs.shape[1]:], skip_special_tokens=True).strip()
# Interleave methods by case; no conversation history or labels passed to model.
rows = []
for f in fixtures:
    rows.append({"id":f["id"], "direct":generate(direct + f["evidence"], 32),
                 "extraction":generate(extract + f["evidence"], 128)})
out = Path(args.output)
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(rows, indent=2) + "\n")
scored = json.loads(subprocess.check_output(
    ["node", str(ROOT / "scripts/score-narrative-comparison.mjs"), str(out.resolve())],
    cwd=ROOT, text=True))
report = {"scope":"Public analyst-authored fictional narrative cases; not independent or held-out. Structured reference fields are an oracle input, not a prose competitor.",
          "model":args.model, "model_revision":revision,
          "dataset_sha256":hashlib.sha256(data).hexdigest(), "python":platform.python_version(),
          "torch":torch.__version__, "transformers":transformers.__version__,
          "config":{"device":"cpu","seed":0,"do_sample":False,"direct_max_tokens":32,
                    "extraction_max_tokens":128,"direct_prompt":direct,"extraction_prompt":extract},
          "raw_outputs":rows,"score":scored}
out.with_suffix(".report.json").write_text(json.dumps(report,indent=2)+"\n")
print("NARRATIVE_RESULT " + json.dumps(report,sort_keys=True))
