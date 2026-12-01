FROM python:3.12-slim
WORKDIR /app
COPY apps/api/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt
COPY apps/api/requirements-gemini.txt ./requirements-gemini.txt
ARG BEATRICE_INSTALL_GEMINI=false
RUN if [ "$BEATRICE_INSTALL_GEMINI" = true ]; then pip install --no-cache-dir -r requirements-gemini.txt; fi
RUN install -d -m 0700 -o 65534 -g 65534 /var/lib/beatrice
COPY apps/api/beatrice apps/api/beatrice
COPY packages/templates/auto-premium packages/templates/auto-premium
COPY packages/interactive-engine/manifest.json packages/interactive-engine/manifest.json
COPY packages/interactive-engine/effects/clip-path-reveal/portable.css packages/interactive-engine/effects/clip-path-reveal/portable.css
USER 65534:65534
CMD ["uvicorn", "--app-dir", "apps/api", "beatrice.main:app", "--host", "0.0.0.0", "--port", "8000", "--no-access-log"]
