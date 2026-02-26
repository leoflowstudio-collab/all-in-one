# All-in-One AI Life Suite

A single-page web app that combines:

- AI-style fitness and macro planning
- Nutrition analysis from camera capture + ingredient tagging
- Predictive home maintenance reminders
- Niche language micro-lessons
- Freelancer finance and pricing intelligence

## Run locally (required)

> Open through a local web server (not `file://`) so camera and browser APIs work correctly.

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Troubleshooting

- If the page opens but camera fails: ensure camera permission is granted in the browser.
- If camera is unsupported, the app still works with manual ingredient entry.
- If a section shows no output, refresh and retry; inputs now include safer fallback parsing.

## Notes on accuracy

This implementation uses transparent deterministic formulas and rule-based logic so users can inspect recommendations. For production-grade, near-real-world accuracy, connect each module to validated ML models, verified nutrition databases, and domain-specific compliance layers.
