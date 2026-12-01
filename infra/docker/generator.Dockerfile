FROM python:3.12-slim
WORKDIR /template
COPY render.py example.json ./
USER 65534:65534
CMD ["sh", "-c", "python render.py example.json /tmp/demo.html && cat /tmp/demo.html"]
