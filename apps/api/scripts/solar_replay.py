"""Record a deterministic Core run with fictional solar data for the public portfolio."""
import argparse
import hashlib
from io import BytesIO
import json
from pathlib import Path
import time
from uuid import NAMESPACE_URL, uuid5
from zipfile import ZipFile

from beatrice.classification import classify
from beatrice.core_contract import ProjectBriefing, WebsiteSpec
from beatrice.core_engine import render_project, renderer_version
from beatrice.planner import normalize
from creative_examples import EXAMPLES


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    briefing = ProjectBriefing.model_validate(EXAMPLES["energia-solar"])
    job = {
        "id": uuid5(NAMESPACE_URL, "titanium-solar-version").hex,
        "project": uuid5(NAMESPACE_URL, "titanium-solar-project").hex,
        "seed": 0,
        "personalize": False,
        "renderer": renderer_version(),
        "briefing": briefing.model_dump_json(),
    }
    started = time.perf_counter()
    events = []

    def event(state):
        events.append({"state": state, "ms": round((time.perf_counter() - started) * 1000, 2)})

    event("briefing")
    category = classify(normalize(briefing.segment))
    event("classification")
    payload = render_project(job, on_render=lambda: event("rendering"), on_validate=lambda: event("validating"))
    event("completed")
    with ZipFile(BytesIO(payload)) as archive:
        spec = WebsiteSpec.model_validate_json(archive.read("site-spec.json"))
        quality = json.loads(archive.read("qa.json"))
        for page in spec.pages:
            (args.output / page.path).write_bytes(archive.read(page.path))
    replay = {
        "briefing": {"name": briefing.business, "segment": briefing.segment, "services": list(spec.site.content.offerings)},
        "niche": category.niche,
        "sections": list(spec.site.sections),
        "pages": [page.label for page in spec.pages],
        "palette": spec.site.design_tokens.palette,
        "effects": [effect.effect_id for effect in spec.site.interactive_effects],
        "policy": quality["pages"]["index.html"]["policy"],
        "renderer": job["renderer"],
        "checksum": hashlib.sha256(payload).hexdigest(),
        "events": events,
    }
    (args.output / "replay.json").write_text(json.dumps(replay, ensure_ascii=False, indent=2) + "\n")
    (args.output / "site.zip").write_bytes(payload)


if __name__ == "__main__":
    main()
