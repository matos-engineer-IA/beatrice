"""Taxonomia local. Aliases de nicho vencem categorias genéricas."""
from dataclasses import dataclass
from difflib import SequenceMatcher
from functools import lru_cache


TAXONOMY = {
    "auto-premium": ("estetica automotiva", "detalhamento automotivo", "car detailing"),
    "gaming": ("loja de jogos", "loja gamer", "comercio de videogames", "games e consoles",
               "videogames", "loja de games"),
    "solar": ("energia solar", "fotovoltaico", "fotovoltaica", "painel solar"),
    "architecture": ("arquitetura", "urbanismo", "design de interiores"),
    "commerce": ("loja", "comercio", "varejo", "ecommerce", "e commerce", "padaria", "revenda", "pet shop"),
    "services": ("servico", "servicos", "salao", "clinica", "oficina", "consultoria", "estetica",
                 "manutencao", "construcao civil", "academia", "restaurante", "barbearia"),
    "institutional": ("institucional", "associacao", "fundacao", "ong", "instituto", "cooperativa",
                      "organizacao", "tecnologia"),
}
TEMPLATE = {"gaming": "commerce", "solar": "services", "architecture": "institutional"}


@dataclass(frozen=True)
class Classification:
    niche: str
    template: str
    score: int
    rule: str


@lru_cache(maxsize=256)
def classify_terms(known_terms: tuple[str, ...]) -> Classification:
    scores = [(len(alias.split()) * 100 + len(alias), niche)
              for niche, aliases in TAXONOMY.items() for alias in aliases if alias in known_terms]
    if not scores:
        return Classification("unknown", "institutional", 0, "generic_fallback")
    score, niche = max(scores)
    return Classification(niche, TEMPLATE.get(niche, niche), score, "taxonomy_alias")


def classify(segment: str) -> Classification:
    # Recebe texto normalizado. Cache apenas de termos do catálogo, sem texto privado.
    padded = f" {segment} "
    exact = classify_terms(tuple(alias for aliases in TAXONOMY.values() for alias in aliases
                                 if f" {alias} " in padded))
    specific = ("auto-premium", "gaming", "solar", "architecture")
    if exact.score >= 200 or exact.niche in specific or not segment:
        return exact
    candidates = []
    for niche in specific:
        best = max((SequenceMatcher(None, alias, segment).ratio() for alias in TAXONOMY[niche]
                    if len(alias) >= 8 and abs(len(alias) - len(segment)) <= 2), default=0)
        candidates.append((best, niche))
    best, second = sorted(candidates, reverse=True)[:2]
    confidence, niche = best
    if confidence >= 0.90 and confidence - second[0] >= 0.05:
        return Classification(niche, TEMPLATE.get(niche, niche), round(confidence * 100), "approximate_alias")
    return exact
