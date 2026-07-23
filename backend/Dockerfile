# Beach Index API — image for Hugging Face Spaces (Docker SDK).
#
# Build context is backend/. Model weights (*.pt) are NOT in the GitHub repo;
# they live in the Space repo via git LFS, so they are present at build time
# there but absent in a plain GitHub checkout.

# -slim, not the full python:3.11 image: the full one carries ~700 MB of
# compilers and headers this app never uses at runtime.
FROM python:3.11-slim

# OpenCV needs these shared libraries and the slim image has neither. Without
# them `import cv2` fails at startup with "libGL.so.1: cannot open shared
# object file" — a confusing error for what is really a missing OS package.
#   libgl1        -> libGL.so.1
#   libglib2.0-0  -> libgthread / libglib, pulled in by cv2's video modules
RUN apt-get update && apt-get install -y --no-install-recommends \
        libgl1 \
        libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# Hugging Face Spaces runs containers as UID 1000, NOT root. Files copied in as
# root would be read-only to the app, and the SQLite database plus the ingested
# frames both need write access — so create that user up front and own
# everything to it.
RUN useradd -m -u 1000 appuser
ENV HOME=/home/appuser \
    PATH=/home/appuser/.local/bin:$PATH \
    PYTHONUNBUFFERED=1 \
    HF_HOME=/home/appuser/.cache/huggingface

WORKDIR /app

# Dependencies first, so editing application code doesn't invalidate the (slow)
# pip layer.
COPY --chown=appuser:appuser requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY --chown=appuser:appuser . .

USER appuser

# Bake the summariser into the image. Without this the FIRST request after every
# cold start pays a ~1 GB download from the HF hub before it can answer, and on
# a Space that restart happens often.
RUN python -c "import summarize; summarize.load_summarizer()" || \
    echo "WARN: summariser prefetch failed; it will download at runtime"

# The app writes here; make sure the directories exist and are owned correctly
# even when no volume is mounted.
RUN mkdir -p data/uploads

# Spaces routes public traffic to 7860. Any other port and the Space builds
# successfully but serves nothing.
EXPOSE 7860

# --workers 1 IS LOAD-BEARING, for two independent reasons:
#   1. MEMORY. Each worker loads its own copy of the models — measured at
#      ~900 MB — so two workers would need ~1.8 GB.
#   2. CORRECTNESS. main.py starts the hourly poller inside the app when
#      RUN_POLLER=1. Every worker would run its own scheduler and ingest the
#      same cam frame twice an hour, duplicating rows and doubling inference.
# Do not raise this without moving the scheduler out of the app process.
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "7860", "--workers", "1"]
