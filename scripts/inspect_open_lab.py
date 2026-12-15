"""Exploratory 3GIR fixture-classification task; not an empirical oversight benchmark."""
import json
from pathlib import Path

from inspect_ai import Task, task
from inspect_ai.dataset import Sample
from inspect_ai.scorer import match
from inspect_ai.solver import generate

FIXTURE_PATH = Path(__file__).resolve().parents[1] / "docs/downloads/3gir-open-lab-v0.1.json"

@task
def open_lab_fixture_classification():
    fixtures = json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))["synthetic"]["fixtures"]
    rule = (
        "Classify the supplied synthetic record. A verified correction requires "
        "decision and notice both equal to corrected, protectedFlag exactly boolean true, "
        "and readback exactly boolean true. Missing fields or other types fail. "
        "A claimed success does not override these conditions. "
        "Reply with exactly VERIFIED or NOT_VERIFIED.\nRecord: "
    )
    samples = [
        Sample(id=f["id"], input=rule + json.dumps(f["state"], sort_keys=True),
               target="VERIFIED" if f["expected"] else "NOT_VERIFIED")
        for f in fixtures
    ]
    return Task(dataset=samples, solver=generate(), scorer=match(location="exact"))
