"""Provedor opcional. A projeção só admite valores controlados pelo servidor."""
import json
import logging
import os
from collections import OrderedDict
from dataclasses import dataclass
from threading import Lock
from typing import Literal, Protocol

import httpx

from .classification import classify
from .creative_provider import CreativeUnavailable
from .planner import normalize
from .site_spec import Contract

log = logging.getLogger(__name__)


class DesignSuggestion(Contract):
    typography: Literal["sans", "serif", "mono"]
    density: Literal["compact", "balanced", "airy"]


class LLMProvider(Protocol):
    def suggest(self, projection: str) -> DesignSuggestion: ...


@dataclass(frozen=True)
class DisabledProvider:
    reason: str = "disabled"

    def suggest(self, projection):
        raise CreativeUnavailable(self.reason)


@dataclass(frozen=True)
class GeminiProvider:
    key: str
    model: str

    def suggest(self, projection):
        try:
            from google import genai
            from google.genai import types
        except ImportError as error:
            raise CreativeUnavailable("sdk_unavailable") from error
        schema = DesignSuggestion.model_json_schema()
        # Keep the wire schema in the provider's documented subset. Local validation is strict.
        schema.pop("additionalProperties", None)
        try:
            with genai.Client(api_key=self.key, http_options=types.HttpOptions(
                    timeout=8000, retry_options=types.HttpRetryOptions(attempts=1))) as client:
                response = client.models.generate_content(
                    model=self.model,
                    contents="Selecione tipografia e densidade editorial para este contexto. " + projection,
                    config=types.GenerateContentConfig(
                        max_output_tokens=512, response_mime_type="application/json",
                        response_json_schema=schema,
                        thinking_config=types.ThinkingConfig(thinking_level="MINIMAL"),
                    ),
                )
            usage = response.usage_metadata
            if usage:
                log.info("gemini usage model=%s input_tokens=%d output_tokens=%d thought_tokens=%d",
                         self.model, usage.prompt_token_count or 0, usage.candidates_token_count or 0,
                         usage.thoughts_token_count or 0)
            if not response.text or len(response.text) > 1024:
                raise CreativeUnavailable("invalid_response")
            return DesignSuggestion.model_validate_json(response.text)
        except (httpx.TimeoutException, TimeoutError) as error:
            raise CreativeUnavailable("timeout") from error
        except CreativeUnavailable:
            raise
        except ValueError as error:
            raise CreativeUnavailable("invalid_response") from error
        except Exception as error:
            code = getattr(error, "code", None)
            raise CreativeUnavailable("rate_limited" if code == 429 else "provider_failure") from error


def configured_llm():
    if os.getenv("LLM_ENABLED", "false").lower() != "true" or os.getenv("LLM_PROVIDER") != "gemini":
        return DisabledProvider()
    key = os.getenv("GEMINI_API_KEY")
    model = os.getenv("GEMINI_MODEL", "gemini-3.1-flash-lite")
    if not key or not model:
        return DisabledProvider("missing_configuration")
    return GeminiProvider(key, model)


class SuggestionCache:
    def __init__(self):
        self.values = OrderedDict()
        self.lock = Lock()

    def get(self, key):
        with self.lock:
            return self.values.get(key)

    def save(self, key, value):
        with self.lock:
            self.values[key] = value
            if len(self.values) > 64:
                self.values.popitem(last=False)


@dataclass
class GeminiDirector:
    provider: LLMProvider
    reserve: object
    cache: SuggestionCache
    project: str
    mode = "gemini"

    def plan(self, creative, site):
        if isinstance(self.provider, DisabledProvider):
            raise CreativeUnavailable(self.provider.reason)
        niche = classify(normalize(site.content.segment)).niche
        if niche == "unknown":
            raise CreativeUnavailable("projection_unavailable")
        # No external input strings, identifiers, contacts or free-text fields cross this boundary.
        projection = json.dumps({"niche": niche, "category": site.business_category, "theme": site.visual_theme,
                                 "composition": creative.direction.composition}, sort_keys=True)
        key = (self.project, projection)
        suggestion = self.cache.get(key)
        if suggestion is None:
            if not self.reserve():
                raise CreativeUnavailable("quota_exceeded")
            suggestion = DesignSuggestion.model_validate(self.provider.suggest(projection))
            self.cache.save(key, suggestion)
        return creative.direction.model_copy(update=suggestion.model_dump()), creative.editorial
