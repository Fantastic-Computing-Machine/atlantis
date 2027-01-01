# AI Assistant Guide

Enable AI assistance to generate and edit Mermaid diagrams using natural language.

Server endpoint: `POST /api/ai/assist` (requires valid CSRF token). UI handles CSRF automatically.

## Configuration

1. **API Key**:
   - **Environment Variable (Recommended)**: Set `AI_API_KEY=sk-...` in `.env` or Docker env. When set, the key is read-only in the UI.
   - **UI Setup**: Go to **Settings → AI**, paste your key, and click Save. Keys are stored locally in the database.

2. **Providers**:
   - **OpenAI**: Default. Model: `gpt-4o-mini`.
   - **Gemini**: Model: `gemini-3.1-flash-lite-preview` (override with `GEMINI_MODEL`).
   - **Auto-detect**: Chooses provider from key prefix (`sk-...` vs `AIza...`/`gsk_...`).

### Use an OpenAI-compatible server

Set these three variables on the **server** and restart your local instance
(or recreate the Compose service). The address is the API base, including any
version or proxy path. Atlantis appends `/chat/completions`. A host with no
path uses `/v1`. Use HTTPS, or HTTP on loopback for local development.

For example, to route a Gemini model through Deftrouter's Chat Completions
endpoint instead of Google AI Studio, set the following values and supply
`AI_COMPATIBLE_API_KEY` separately through your deployment's secret settings:

```dotenv
AI_COMPATIBLE_BASE_URL=https://api.deftrouter.com/v1
AI_COMPATIBLE_MODEL=google-gemini-3-5-flash-lite
```

This configuration selects the protocol explicitly, even if the key prefix
would normally select Gemini. The model ID must be available on your account.
The example was checked with a simulated response, without a live generation.

- Check the server origin and model in **Settings → AI** before sending a
  diagram. The server receives your instruction and the current diagram.
  A syntax correction can make up to two additional requests to the same model.
- Use a dedicated key. The app won't reuse `AI_API_KEY` or the saved key for
  this endpoint. Partial settings disable assistance. Redirects are rejected.
- To restore the previous provider and its settings, remove all three
  `AI_COMPATIBLE_*` variables and restart. Use a base URL without credentials,
  a query, a fragment or the final `/chat/completions` suffix.

## Usage

Open the **AI helper** panel in the editor and enter a prompt.

- **Create**: "Sequence diagram for user login flow"
- **Edit**: "Add an error state after validation"

### Tips

- Specify diagram type if ambiguous: "Flowchart for..."
- Keep prompts simple and iterative.
- Do not paste sensitive data/secrets into prompts.

## Troubleshooting

- **AI Key Not Configured**: Set `AI_API_KEY` or configure in Settings.
- **Request Failed**: provider error, network issue, or missing CSRF token (ensure browser loads the app to set the CSRF cookie).
- **Mermaid Validation Failed**: AI generated invalid syntax. Try a simpler prompt.

### API Endpoint

`POST /api/ai/assist`

- Headers: `x-csrf-token` from app cookie (handled automatically by UI)
- Payload: `{ "prompt": "...", "diagramId": "...", "content": "..." }`

---

## Related Documentation

- [Settings](settings.md) - AI API key configuration
- [API Guide](API_GUIDE.md) - REST API documentation
- [Container Startup](CONTAINER_STARTUP.md) - Docker deployment guide
