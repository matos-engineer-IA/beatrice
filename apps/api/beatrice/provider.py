import logging
import os
from datetime import UTC, datetime
from decimal import Decimal, InvalidOperation
from threading import Lock

import httpx
from pydantic import BaseModel, ConfigDict, Field

log = logging.getLogger(__name__)
OUTPUT_LIMIT = 128


class Question(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    question: str = Field(min_length=8, max_length=220)


class Demonstration:
    mode = "demo"

    def question(self, canonical):
        return canonical


class OpenAI:
    mode = "openai"

    def __init__(self, key, model, daily_calls, transport=None):
        self.key, self.model, self.daily_calls = key, model, daily_calls
        self.transport = transport
        self.lock = Lock()
        self.reserve = None

    def question(self, canonical):
        today = datetime.now(UTC).date().isoformat()
        if self.reserve is not None:
            if not self.reserve(today, self.daily_calls):
                return canonical
        else:
            with self.lock:
                if getattr(self, "day", None) != today:
                    self.day, self.calls = today, 0
                if self.calls >= self.daily_calls:
                    return canonical
                self.calls += 1
        try:
            with httpx.Client(timeout=5, transport=self.transport, trust_env=False) as client:
                response = client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={"Authorization": f"Bearer {self.key}"},
                    json={
                        "model": self.model, "store": False,
                        "max_completion_tokens": OUTPUT_LIMIT,
                        "messages": [{
                            "role": "system",
                            "content": "Reformule a pergunta em português brasileiro. Uma pergunta breve, "
                                       "sem pedir dados pessoais, sem adicionar fatos ou mudar o assunto. "
                                       "Retorne JSON com a chave question.",
                        }, {"role": "user", "content": canonical}],
                        "response_format": {"type": "json_object"},
                    },
                )
                response.raise_for_status()
                data = response.json()
            usage = data.get("usage") or {}
            log.info("provider usage model=%s input=%s output=%s", self.model,
                     usage.get("prompt_tokens"), usage.get("completion_tokens"))
            return Question.model_validate_json(data["choices"][0]["message"]["content"]).question
        except (httpx.HTTPError, ValueError, KeyError, IndexError, TypeError):
            log.warning("provider question unavailable; using deterministic prompt")
            return canonical


def configured_provider():
    key = os.getenv("OPENAI_API_KEY")
    model = os.getenv("BEATRICE_OPENAI_MODEL")
    try:
        limit = int(os.getenv("BEATRICE_AI_DAILY_CALLS", "0"))
        budget = Decimal(os.getenv("BEATRICE_AI_DAILY_BUDGET_USD", "0"))
        reserve = Decimal(os.getenv("BEATRICE_AI_MAX_CALL_USD", "0"))
        if budget.is_finite() and reserve.is_finite() and budget > 0 and reserve > 0:
            limit = min(limit, int(budget // reserve))
        else:
            limit = 0
    except (InvalidOperation, ValueError, OverflowError):
        limit = 0
    return OpenAI(key, model, limit) if key and model and limit > 0 else Demonstration()
