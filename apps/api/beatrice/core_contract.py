from typing import Annotated, Literal
from uuid import UUID

from pydantic import Field, StringConstraints, model_validator

from .briefing import Text
from .site_spec import Contract, SiteSpec

Page = Literal["index.html", "ofertas.html"]
State = Literal["queued", "planning", "rendering", "validating", "completed", "failed", "cancelled"]


class ProjectBriefing(Contract):
    schema_version: Literal["1.0"] = "1.0"
    business: Text
    segment: Text
    services: Text
    audience: Text | None = None
    objective: Text | None = None
    visual: Text | None = None
    features: Text | None = None
    references: Text | None = None
    contact: Literal["e-mail", "email", "whatsapp", "telefone", "a definir"] | None = None


class ProjectCreate(Contract):
    briefing: ProjectBriefing
    retention_accepted: Literal[True]


class BriefingEdit(Contract):
    briefing: ProjectBriefing
    revision: int = Field(ge=1)


class Generation(Contract):
    seed: int = Field(default=0, ge=0, le=2147483647)
    personalize: bool = False
    request_key: Annotated[str, StringConstraints(pattern=r"^[A-Za-z0-9_-]{1,64}$")] | None = None


class PageSpec(Contract):
    path: Page
    label: Literal["Início", "Catálogo", "Serviços", "Soluções"]
    components: tuple[Literal["home", "offer-index"], ...]


class WebsiteSpec(Contract):
    """Envelope versionado. Preserva a representação do SiteSpec da API anterior."""
    schema_version: Literal["3.0"] = "3.0"
    project_id: UUID
    revision_id: UUID
    renderer_version: Annotated[str, StringConstraints(pattern=r"^[a-f0-9]{64}$")]
    seed: int = Field(ge=0, le=2147483647)
    site: SiteSpec
    pages: tuple[PageSpec, PageSpec]

    @model_validator(mode="after")
    def validate_routes(self):
        if self.pages != pages_for(self.site):
            raise ValueError("Páginas incompatíveis com o template.")
        return self


def pages_for(site):
    label = {"commerce": "Catálogo", "services": "Serviços", "institutional": "Soluções"}
    return (PageSpec(path="index.html", label="Início", components=("home",)),
            PageSpec(path="ofertas.html", label=label[site.business_category], components=("offer-index",)))
