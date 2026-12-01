from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

Short = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=140)]
Copy = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=330)]
Composition = Literal["storefront", "technical", "editorial"]
Layout = Literal["image-led", "split", "asymmetric", "type-led"]
CreativeSection = Literal["about", "offerings", "showcase", "benefits", "process", "faq"]


class Contract(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)


class Direction(Contract):
    composition: Composition
    hero_layout: Layout
    tone: Short
    value_proposition: Copy
    conversion: Literal["catalog", "quote", "contact"]
    art_direction: Copy
    style_reference: Short
    palette: Literal["graphite", "solar", "stone"]
    typography: Literal["mono", "sans", "serif"]
    density: Literal["compact", "balanced", "airy"]
    image_need: Literal["product", "solar", "portfolio", "none"]
    order: tuple[CreativeSection, ...] = Field(min_length=2, max_length=6)


class FAQ(Contract):
    question: Short
    answer: Copy


class Editorial(Contract):
    headline: Short
    subheadline: Copy
    introduction: Copy
    offering_descriptions: tuple[Copy, ...] = Field(max_length=12)
    benefits: tuple[Short, ...] = Field(max_length=4)
    faq: tuple[FAQ, ...] = Field(max_length=4)
    cta: Short
    microcopy: Short


class CreativePlan(Contract):
    mode: Literal["deterministic", "openai", "gemini", "fallback"]
    category: Literal["commerce", "services", "institutional"]
    objective: Copy | None
    audience: Copy | None
    direction: Direction
    editorial: Editorial
    supported: tuple[str, ...]
    unavailable: tuple[str, ...]
    unknown: tuple[str, ...]
    review_required: Literal[True] = True
