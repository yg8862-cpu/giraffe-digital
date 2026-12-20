# Pet & holiday photo templates

Internal review app for a one-time **$4.99 HD unlock**. Pick a template, upload a photo, preview a watermarked image, then pay once to download the HD file.

This folder is not linked from the public Giraffe Reply homepage.

## Local run

```bash
cd apps/ai-photo-templates
cp .env.example .env
npm install
npm start
```

Open [http://127.0.0.1:8787/apps/ai-photo-templates/](http://127.0.0.1:8787/apps/ai-photo-templates/).

With no keys in `.env`, the server starts in **Demo Mode**:

- `POST /api/generate` composites the uploaded photo locally and returns a watermarked preview (`demoMode: true`).
- `POST /api/checkout` returns `{ demoMode: true }`.
- `POST /api/demo-unlock/:jobId` unlocks the HD file only while `CREEM_API_KEY` is empty.
- No FAL credits are spent and no Creem charge is created.

## Tests

```bash
cd apps/ai-photo-templates
npm test
```

The suite covers the demo click path, the unpaid download gate, Creem webhook HMAC checks, and mocked FAL/Creem payloads.

## FAL setup

1. Create a key at [fal.ai](https://fal.ai/dashboard/keys).
2. Set `FAL_KEY` in `.env`.
3. Optional: set `FAL_IMAGE_MODEL`. The default is `fal-ai/nano-banana-pro`. Photo uploads are sent to `https://fal.run/fal-ai/nano-banana-pro/edit` with the image as a base64 data URI and a template prompt.
4. Restart `npm start`. The UI leaves Demo Mode for generation when `FAL_KEY` is present.

The unwatermarked HD PNG is stored on the server and is not returned by `/api/generate`.

## Creem setup

1. Create a **one-time** product priced at **$4.99 USD**.
2. Copy the product id into `CREEM_PRODUCT_ID`.
3. Test mode:
   - `CREEM_TEST_MODE=true`
   - use a test API key in `CREEM_API_KEY`
   - checkout calls `https://test-api.creem.io/v1/checkouts`
4. Live mode:
   - `CREEM_TEST_MODE=false`
   - use a live API key
   - checkout calls `https://api.creem.io/v1/checkouts`
5. Set `APP_BASE_URL` to the public origin of this Node server.
6. Point a Creem webhook at `${APP_BASE_URL}/api/webhooks/creem` and put the signing secret in `CREEM_WEBHOOK_SECRET`.
7. Restart `npm start`.

Checkout success returns to:

`${APP_BASE_URL}/apps/ai-photo-templates/?jobId=...&paid=1`

The page polls `GET /api/order/:jobId`. If the webhook is late, pass `checkout_id` and the server can confirm the session with Creem before unlocking `GET /api/download/:jobId`.

`POST /api/demo-unlock/:jobId` is disabled whenever `CREEM_API_KEY` is set.

## Environment

See `.env.example`. Never commit `.env` or real API keys.
