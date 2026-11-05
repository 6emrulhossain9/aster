# Prompts.md

No AI prompts exist yet — the AI layer is Phase 6 scope per `Phases.md`.

When Phase 6 begins, this file will record, for every local-AI feature (pre-publish content moderation, feed/discover ranking, etc.):

- The exact prompt template used
- Model name + version (e.g. `llama3.1:8b`, `llama-guard3:8b`)
- Whether it runs dev-time only (Ollama on dev machine) or at runtime (sidecar per Architecture.md §8)
- Cost ceiling / rate limit of the inference sidecar, if runtime

Per the master prompt's explicit rule: no AI prompt is added or changed in code without a corresponding entry here in the same commit.
