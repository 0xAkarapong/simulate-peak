# Monday.com Webhook Receiver — Elysia Server

This project is a local Elysia (Bun) HTTP server that receives and processes webhook events from Monday.com.

## Features

- **Webhook Receiver:** Handles the Monday.com challenge/verification handshake and parses incoming events.
- **Simulator:** Exposes a `/simulate` endpoint for local testing without a real Monday.com board.
- **Structured Logging:** Beautiful console logs for all event types and processing steps.
- **Security:** Basic token-based security via query parameters.

## Tech Stack

- **Runtime:** Bun
- **Framework:** Elysia
- **Validation:** TypeBox (via Elysia `t`)
- **Language:** TypeScript

## Getting Started

1.  **Install dependencies:**
    ```bash
    bun install
    ```

2.  **Configure environment:**
    Edit `.env` and set your `WEBHOOK_SECRET_TOKEN`.

3.  **Run the server:**
    ```bash
    bun run dev
    ```

## Endpoints

- `POST /webhook/monday?token=your-secret-token-here`: Receiver for Monday.com webhooks.
- `POST /simulate`: Test endpoint for local development.
- `GET /health`: Health check.

## Simulation Scenarios

Use the following cURL to simulate events:

```bash
# Simulate create_item
curl -X POST http://localhost:3000/simulate \
  -H "Content-Type: application/json" \
  -d '{"scenario": "create_item"}'
```

## Deployment on Vercel

This project is configured to be deployed as a Vercel Serverless Function using the Bun runtime.

### Steps to Deploy

1.  **Push your code** to a GitHub repository.
2.  **Import the project** in the [Vercel Dashboard](https://vercel.com/new).
3.  **Configure Environment Variables** in Vercel:
    - `VERCEL`: `1` (Automatically set by Vercel, used to prevent `app.listen()`).
    - `WEBHOOK_SECRET_TOKEN`: Your secret token.
    - `MONDAY_API_TOKEN`: Your Monday.com API token.
4.  **Deploy!** Vercel will automatically detect the configuration and deploy the app.

The project uses a `vercel.json` rewrite to route all traffic to the Elysia app defined in `src/index.ts` via `api/index.ts`.
