from typing import Annotated, Literal
from uuid import UUID, uuid4

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, model_validator

from .creative_contract import CreativePlan
from .interactive import InteractiveEffect

Category = Literal["commerce", "services", "institutional"]
ThemeName = Literal["minimalista", "premium", "corporativo", "futurista", "cyberpunk", "industrial", "brutalista", "editorial"]
Section = Literal["hero", "about", "categories", "catalog", "featured", "services",
                  "gallery", "highlights", "solutions", "contact", "chat-demo", "team"]
Feature = Literal["catalog", "categories", "featured", "contact", "gallery", "chat-demo"]


class Contract(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)


class DesignTokens(Contract):
    palette: Literal["paper", "ink", "navy", "plasma", "acid"]
    typography: Literal["sans", "editorial", "system", "technical", "terminal"]
    spacing: Literal["airy", "luxury", "compact", "modular", "dense"]
    borders: Literal["hairline", "soft", "rounded", "framed", "cut"]
    background: Literal["plain", "radial", "split", "grid", "terminal"]
    effect: Literal["none", "engraving", "rule", "orbit", "scanline"]
    motion: Literal["none", "fade", "rise", "signal"]


Copy = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=500)]


class SiteContent(Contract):
    segment: Copy
    offerings: tuple[Copy, ...] = Field(min_length=1, max_length=12)
    audience: Copy | None = None
    objective: Copy | None = None
    contact_channel: Copy | None = None
    style_note: Copy | None = None
    team: tuple[Copy, ...] = Field(default=(), max_length=12)


class SiteMetadata(Contract):
    demonstration: Literal[True] = True
    generic_fallback: bool = False


class SiteSpec(Contract):
    schema_version: Literal["1.0", "2.0"] = "1.0"
    site_id: UUID = Field(default_factory=uuid4)
    business_name: Copy
    business_category: Category
    template_id: Annotated[str, StringConstraints(pattern=r"^[a-z][a-z0-9-]{0,47}$")]
    visual_theme: ThemeName
    design_tokens: DesignTokens
    sections: tuple[Section, ...] = Field(min_length=2, max_length=12)
    content: SiteContent
    requested_features: tuple[Copy, ...] = Field(max_length=12)
    supported_features: tuple[Feature, ...]
    unavailable_features: tuple[Copy, ...] = Field(max_length=12)
    asset_references: tuple[Annotated[str, StringConstraints(pattern=r"^[a-z][a-z0-9-]{0,47}$")], ...] = Field(default=(), max_length=1)
    metadata: SiteMetadata
    creative: CreativePlan | None = None
    interactive_effects: tuple[InteractiveEffect, ...] = Field(default=(), max_length=1)

    @model_validator(mode="after")
    def check_version(self):
        if (self.schema_version == "2.0") != (self.creative is not None):
            raise ValueError("SiteSpec 2.0 exige CreativePlan")
        if self.schema_version == "1.0" and self.asset_references:
            raise ValueError("SiteSpec 1.0 não aceita ativos")
        if self.interactive_effects and (self.schema_version != "2.0" or "hero" not in self.sections
                                         or not self.asset_references):
            raise ValueError("O efeito de mídia requer um hero com ativo.")
        return self
