FROM mcr.microsoft.com/playwright:v1.65.2-noble@sha256:d25b33f3d4d72b7cdc149823ebe8ced8df5d9cd2ceb543cfc92e1bfac071d2e5

RUN apt-get update && apt-get install -y --no-install-recommends build-essential python3 \
    && npm install --global pnpm@11.24.0 \
    && mkdir -p /opt/branchatlas-pnpm-store \
    && chmod 1777 /opt/branchatlas-pnpm-store \
    && rm -rf /var/lib/apt/lists/*

ENV CI=true
