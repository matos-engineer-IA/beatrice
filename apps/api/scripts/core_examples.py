"""Exporta cinco fixtures fictícias e mede geração offline no processo atual."""
import argparse
from io import BytesIO
from pathlib import Path
from statistics import median
from time import perf_counter
import tracemalloc
from uuid import uuid4
from zipfile import ZipFile

from beatrice.classification import classify
from beatrice.core_contract import ProjectBriefing
from beatrice.core_engine import render_project, renderer_version
from beatrice.planner import normalize
from creative_examples import EXAMPLES


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    args.output.mkdir()
    cases = {
        **EXAMPLES,
        "automotivo": {"business": "Oficina Fictícia", "segment": "Estética automotiva",
                       "services": "Lavagem, polimento", "visual": "premium"},
        "desconhecido": {"business": "Projeto Fictício", "segment": "Segmento singular",
                         "services": "Apresentações e oficinas"},
    }
    renderer = renderer_version()
    print("caso classificação_ms planejamento_ms renderização_ms qa_zip_ms total_ms heap_KiB ZIP_bytes")
    for name, data in cases.items():
        briefing = ProjectBriefing.model_validate(data)
        job = {"briefing": briefing.model_dump_json(), "project": uuid4().hex, "id": uuid4().hex,
               "seed": 0, "renderer": renderer, "personalize": False}
        timings = []
        for _ in range(10):
            start = perf_counter()
            classify(normalize(briefing.segment))
            checkpoints = [start, perf_counter()]
            payload = render_project(job, on_render=lambda: checkpoints.append(perf_counter()),
                                     on_validate=lambda: checkpoints.append(perf_counter()))
            end = perf_counter()
            checkpoints.append(end)
            timings.append([*((right - left) * 1000 for left, right in zip(checkpoints, checkpoints[1:])),
                            (end - start) * 1000])
        tracemalloc.start()
        render_project(job)
        _, peak = tracemalloc.get_traced_memory()
        tracemalloc.stop()
        print(name, *(f"{median(column):.2f}" for column in zip(*timings)), round(peak / 1024), len(payload))
        directory = args.output / name
        directory.mkdir()
        (args.output / (name + ".zip")).write_bytes(payload)
        with ZipFile(BytesIO(payload)) as artifact:
            for path in artifact.namelist():
                (directory / path).write_bytes(artifact.read(path))


if __name__ == "__main__":
    main()
