---
title: Beach Index API
emoji: 🏖️
colorFrom: blue
colorTo: yellow
sdk: docker
app_port: 7860
pinned: false
---

# Beach Index API

Backend for [Beach Index](https://jerryluo457.github.io/beach_index_app/) — a
live conditions dashboard for four Palm Beach County beaches.

Serves a 0–10 quality index per beach, blending live NWS weather, NOAA tides,
Open-Meteo UV, and three computer-vision models run against public beach-cam
frames:

- **Sargassum** — ResNet34 U-Net segmentation, % sand coverage
- **Crowd** — YOLO with SAHI tiled inference for small, distant figures
- **Water quality** — severity classifier (beta)

A local Qwen2.5-0.5B model writes the plain-language summary, with its output
machine-checked against the readings before display.

## Endpoints

| | |
|---|---|
| `GET /` | health check; lists which models loaded |
| `GET /beaches` | all four beaches |
| `GET /beach/{id}` | one beach, full detail |
| `GET /history/{id}` | stored index history |
| `POST /ingest/{id}` | **authenticated** — runs the models on an uploaded frame |
| `GET /media/{file}` | stored cam frames and model overlays |

## Configuration

Set these as Space **secrets** (Settings → Variables and secrets):

| Name | Purpose |
|---|---|
| `INGEST_TOKEN` | required for `POST /ingest`; without it ingest returns 503 |
| `ALLOWED_ORIGINS` | CORS allowlist, e.g. `https://jerryluo457.github.io` |
| `RUN_POLLER` | set to `1` to scrape the cams hourly from inside the container |

## Notes

- **Storage is ephemeral.** This Space has no persistent disk, so the readings
  database and stored frames reset on restart. The hourly poller repopulates
  them within an hour of daylight.
- **Cam imagery** is sourced from video-monitoring.com and credited in the UI.
- `--workers 1` in the Dockerfile is deliberate — see the comment there.
