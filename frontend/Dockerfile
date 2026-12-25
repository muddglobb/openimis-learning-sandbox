FROM node:20-bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-venv \
    && rm -rf /var/lib/apt/lists/*

RUN python3 -m venv /opt/venv \
    && /opt/venv/bin/pip install --no-cache-dir --upgrade pip

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY ai/requirements.txt ./ai/requirements.txt
RUN /opt/venv/bin/pip install --no-cache-dir -r ./ai/requirements.txt

COPY . .

ENV NODE_ENV=production
ENV PORT=3000
ENV PYTHON_BIN=/opt/venv/bin/python3

EXPOSE 3000

CMD ["node", "server.js"]
