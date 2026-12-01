from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field as ModelField, StringConstraints

Field = Literal["business", "segment", "services", "audience", "objective",
                "visual", "features", "references", "contact"]
Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=500)]
QUESTIONS = {
    "business": "Qual é o nome do seu negócio?",
    "segment": "Em qual segmento seu negócio atua?",
    "services": "Quais produtos, serviços ou soluções você oferece? Separe por vírgulas ou linhas.",
    "audience": "Quem você quer alcançar com o site?",
    "objective": "O que o site deve ajudar seu negócio a fazer?",
    "visual": "Que estilo visual combina com seu negócio?",
    "features": "Quais funcionalidades o site precisa ter?",
    "references": "Tem alguma referência? Se ainda não souber, responda «a definir».",
    "contact": "Qual canal comercial você prefere? Informe só o tipo, sem telefone ou e-mail.",
}
OPTIONAL = {"references", "contact"}


def question_for(field, answers):
    if field == "services":
        from .classification import classify
        from .planner import normalize
        niche = classify(normalize(answers.get("segment", "")))
        if niche.template == "commerce":
            return "Quais categorias e produtos sua loja oferece? Separe por vírgulas ou linhas."
        if niche.template in {"services", "auto-premium"}:
            return "Quais serviços você presta? Separe por vírgulas ou linhas."
    return QUESTIONS.get(field)


class Message(BaseModel):
    model_config = ConfigDict(extra="forbid")
    field: Field
    text: Text


class Briefing(BaseModel):
    confirmed: dict[Field, Text]
    preferences: dict[Field, Text]
    unknown: list[Field]
    team: tuple[Text, ...] = ModelField(default=(), max_length=12)


def structure(answers):
    absent = {"a definir", "não sei", "não informado", "prefiro não informar"}
    known = {key: value for key, value in answers.items() if value.casefold() not in absent}
    return Briefing(
        confirmed={key: known[key] for key in ("business", "segment", "services") if key in known},
        preferences={key: known[key] for key in QUESTIONS if key in known and
                     key not in ("business", "segment", "services")},
        unknown=[key for key in QUESTIONS if key not in known],
    )

