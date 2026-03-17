# PRD: Monday.com Webhook Receiver — Elysia Server

## 1. Project Overview

Build a **local Elysia (Bun) HTTP server** that:
1. Receives webhook events from Monday.com
2. Handles the Monday.com challenge/verification handshake
3. Parses and routes all known Monday.com event types
4. Logs structured event data to the console
5. Exposes a `/simulate` endpoint for local testing without a real Monday.com board

This server is a **development/integration simulator** — not a production deployment.

---

## 2. Tech Stack

| Layer | Choice |
|---|---|
| Runtime | Bun |
| Framework | Elysia (latest) |
| Validation | Elysia `t` (TypeBox) |
| Language | TypeScript |
| Logger | Elysia logger plugin or console structured logs |

```bash
bun add elysia
bun add -d @types/bun
```

---

## 3. Project File Structure

```
monday-webhook-receiver/
├── src/
│   ├── index.ts              # Elysia app entry point
│   ├── routes/
│   │   ├── webhook.ts        # POST /webhook/monday
│   │   └── simulate.ts       # POST /simulate
│   ├── handlers/
│   │   ├── createItem.ts
│   │   ├── updateColumn.ts
│   │   ├── deleteItem.ts
│   │   ├── createUpdate.ts
│   │   └── index.ts          # Event type → handler router
│   ├── schemas/
│   │   └── monday.ts         # All TypeBox schemas
│   ├── types/
│   │   └── monday.ts         # TypeScript interfaces
│   └── utils/
│       ├── logger.ts         # Structured console logger
│       └── security.ts       # Secret token validator
├── .env
├── package.json
└── README.md
```

---

## 4. Environment Variables (`.env`)

```env
PORT=3000

# Optional: Add a secret token to your webhook URL for basic security
# Monday.com does NOT support HMAC for standard webhooks
# Workaround: use a secret in the URL path or query string
WEBHOOK_SECRET_TOKEN=your-secret-token-here

# Monday.com API token (for follow-up GraphQL calls to fetch full item data)
MONDAY_API_TOKEN=your-monday-api-token-here
MONDAY_API_URL=https://api.monday.com/v2
```

---

## 5. Monday.com Webhook Mechanics

### 5.1 Challenge Handshake (REQUIRED)

When a user registers your URL in Monday.com, Monday immediately POSTs a challenge.
**Your server must echo it back within the same request or Monday rejects the URL.**

```
Monday → POST /webhook/monday
Body: { "challenge": "abc123xyz" }

Your server → 200 OK
Body: { "challenge": "abc123xyz" }
```

### 5.2 Security Model

Monday.com standard webhooks have **no HMAC signature**. The only security options are:

- **Secret token in URL**: `POST /webhook/monday?token=SECRET` — validate this on every request
- **JWT via Monday App**: Only if webhook is created through a registered Monday App with an integration feature; Monday sends a `Authorization: Bearer <jwt>` header
- For this simulator, use the **secret token in query string** approach

### 5.3 Retry Policy

- Monday retries **once per minute for 30 minutes** if your endpoint returns non-2xx
- Your server must return `200 OK` quickly (acknowledge first, process async if needed)

### 5.4 Payload Limitation

- `create_item` events: `columnValues` is **always `{}`** (empty) — you must follow up with a GraphQL call using `pulseId` and `boardId` to get full column data
- Column change events: only the **changed column** is included, not the full row

---

## 6. Monday.com Event Types

| Event Type (string) | Trigger |
|---|---|
| `create_pulse` | Item created |
| `update_pulse_name` | Item renamed |
| `delete_pulse` | Item deleted |
| `restore_pulse` | Item restored from trash |
| `move_pulse_to_board` | Item moved to another board |
| `update_column_value` | Any column value changed |
| `update_name_column_value` | Name column specifically changed |
| `update_status_column_value` | Status column changed |
| `update_date_column_value` | Date column changed |
| `update_text_column_value` | Text column changed |
| `update_people_column_value` | People column changed |
| `create_subitem` | Subitem created |
| `delete_subitem` | Subitem deleted |
| `create_update` | Comment/update posted on item |
| `edit_update` | Comment/update edited |
| `delete_update` | Comment/update deleted |
| `create_group` | Group created on board |
| `delete_group` | Group deleted from board |

---

## 7. Full Payload Examples

### 7.1 Challenge Handshake
```json
{ "challenge": "abc123xyz" }
```

### 7.2 `create_pulse` (Create Item)
```json
{
  "event": {
    "userId": 9603417,
    "originalTriggerUuid": null,
    "boardId": 1771812698,
    "pulseId": 1772099344,
    "pulseName": "New task item",
    "groupId": "topics",
    "groupName": "Group Title",
    "groupColor": "#579bfc",
    "isTopGroup": true,
    "columnValues": {},
    "app": "monday",
    "type": "create_pulse",
    "triggerTime": "2025-01-15T09:07:28.210Z",
    "subscriptionId": 73759690,
    "triggerUuid": "b5ed2e17c530f43668de130142445cba"
  }
}
```

### 7.3 `update_column_value` (Column Changed)
```json
{
  "event": {
    "userId": 9603417,
    "originalTriggerUuid": null,
    "boardId": 1771812698,
    "pulseId": 1771812728,
    "pulseName": "My item",
    "columnId": "status",
    "columnType": "color",
    "columnTitle": "Status",
    "value": {
      "label": {
        "index": 3,
        "text": "Done",
        "style": {
          "color": "#0086c0",
          "border": "#3DB0DF",
          "var_name": "blue-links"
        }
      },
      "post_id": null
    },
    "previousValue": null,
    "changedAt": 1633944017.473193,
    "isTopGroup": true,
    "app": "monday",
    "type": "update_column_value",
    "triggerTime": "2025-01-15T09:20:18.022Z",
    "subscriptionId": 73761176,
    "triggerUuid": "504b2eb76c80f672a18f892c0f700e41"
  }
}
```

### 7.4 `create_update` (Comment Posted)
```json
{
  "event": {
    "userId": 9603417,
    "boardId": 1771812698,
    "pulseId": 1772099344,
    "pulseName": "My item",
    "updateId": 123456789,
    "body": "This is a comment",
    "app": "monday",
    "type": "create_update",
    "triggerTime": "2025-01-15T10:00:00.000Z",
    "subscriptionId": 73759690,
    "triggerUuid": "aabbccdd11223344"
  }
}
```

### 7.5 `create_subitem`
```json
{
  "event": {
    "userId": 9603417,
    "boardId": 1771812698,
    "pulseId": 9988776655,
    "pulseName": "Sub task",
    "parentItemId": 1772099344,
    "parentItemBoardId": 1771812698,
    "app": "monday",
    "type": "create_subitem",
    "triggerTime": "2025-01-15T10:05:00.000Z",
    "subscriptionId": 73759690,
    "triggerUuid": "subitem-uuid-here"
  }
}
```

---

## 8. API Endpoints Specification

### `POST /webhook/monday`

Primary webhook receiver.

**Query params:**
- `token` (optional): Secret token for basic security — compare to `WEBHOOK_SECRET_TOKEN` env var

**Request body**: Monday.com webhook payload (see Section 7)

**Behavior:**
1. If `token` query param is present in env config, validate it — return `401` if mismatch
2. If body contains `challenge` field → return `{ challenge: body.challenge }` immediately with `200`
3. Otherwise, extract `body.event`, route to correct handler by `event.type`
4. Return `{ status: "received", type: event.type }` with `200`
5. If body has no `event` and no `challenge` → return `400`

**Responses:**
```
200 { "challenge": "..." }             ← handshake
200 { "status": "received", "type": "create_pulse" }
400 { "error": "Invalid payload" }
401 { "error": "Unauthorized" }
```

---

### `POST /simulate`

Fire a fake Monday.com webhook payload to your own `/webhook/monday` endpoint.

**Request body:**
```json
{
  "scenario": "create_item" 
}
```

**Available scenarios:**
- `create_item`
- `update_column_status`
- `update_column_date`
- `update_column_text`
- `update_column_people`
- `delete_item`
- `create_update`
- `create_subitem`
- `challenge`

**Behavior:** Picks the matching hardcoded payload, self-POSTs to `http://localhost:{PORT}/webhook/monday`, and returns the webhook's response.

**Response:**
```json
{
  "simulated": "create_item",
  "webhookResponse": { "status": "received", "type": "create_pulse" }
}
```

---

### `GET /health`

Simple health check.

**Response:**
```json
{ "status": "ok", "uptime": 12345 }
```

---

## 9. Handler Logic

### `handlers/index.ts`

Central event router. Receives a typed `MondayEvent` object and calls the correct handler.

```typescript
export function routeEvent(event: MondayEvent): void {
  switch (event.type) {
    case "create_pulse":           return handleCreateItem(event);
    case "update_pulse_name":      return handleCreateItem(event); // same handler, name changed
    case "delete_pulse":           return handleDeleteItem(event);
    case "update_column_value":
    case "update_status_column_value":
    case "update_date_column_value":
    case "update_text_column_value":
    case "update_people_column_value":
    case "update_name_column_value": return handleUpdateColumn(event);
    case "create_update":
    case "edit_update":
    case "delete_update":          return handleCreateUpdate(event);
    case "create_subitem":
    case "delete_subitem":         return handleCreateItem(event); // reuse, log differently
    default:
      logger.warn(`Unhandled event type: ${event.type}`);
  }
}
```

### `handlers/createItem.ts`

Log structured item data. Include a TODO comment for a follow-up GraphQL fetch since `columnValues` is always `{}` on `create_pulse`.

### `handlers/updateColumn.ts`

Log `columnTitle`, `columnType`, `previousValue`, and `value`. Handle cases where `previousValue` is `null`.

### `handlers/deleteItem.ts`

Log `pulseId`, `pulseName`, `boardId`.

### `handlers/createUpdate.ts`

Log `updateId`, `body` (comment text), `pulseId`.

---

## 10. Schemas (`schemas/monday.ts`)

Use Elysia `t` (TypeBox) for all validation.

Define:
- `ChallengeSchema` — `{ challenge: t.String() }`
- `MondayEventSchema` — full event object with all optional fields
- `WebhookBodySchema` — union: either has `challenge` or has `event`
- `SimulateBodySchema` — `{ scenario: t.String() }`

All event-specific fields (`columnId`, `columnType`, `value`, `previousValue`, `parentItemId`, etc.) should be `t.Optional(t.Any())` since they only appear on certain event types.

---

## 11. Logger (`utils/logger.ts`)

Create a simple structured logger with emoji prefixes for readability:

```
🤝 [CHALLENGE]  Monday.com verification handshake
📨 [EVENT]      Incoming event type
✅ [HANDLER]    Handler executed successfully  
⚠️  [WARN]       Unhandled event type
❌ [ERROR]      Processing error
🧪 [SIMULATE]   Simulation request
```

Each log line includes: timestamp, level, message, and relevant IDs (boardId, pulseId).

---

## 12. Security (`utils/security.ts`)

```typescript
export function validateSecretToken(
  queryToken: string | undefined,
  envSecret: string | undefined
): boolean {
  if (!envSecret) return true; // no secret configured = open (dev mode)
  if (!queryToken) return false;
  return queryToken === envSecret;
}
```

---

## 13. Entry Point (`src/index.ts`)

```typescript
import { Elysia } from "elysia";
import { webhookRoute } from "./routes/webhook";
import { simulateRoute } from "./routes/simulate";

const PORT = Number(process.env.PORT ?? 3000);

const app = new Elysia()
  .use(webhookRoute)
  .use(simulateRoute)
  .get("/health", () => ({ status: "ok", uptime: process.uptime() }))
  .listen(PORT);

console.log(`🦊 Monday Webhook Receiver running at http://localhost:${PORT}`);
```

---

## 14. Manual Testing with cURL

```bash
# Test challenge handshake
curl -X POST http://localhost:3000/webhook/monday \
  -H "Content-Type: application/json" \
  -d '{"challenge": "test-challenge-abc123"}'

# Expected: {"challenge":"test-challenge-abc123"}

# ──────────────────────────────────────────────

# Simulate create_item event
curl -X POST http://localhost:3000/simulate \
  -H "Content-Type: application/json" \
  -d '{"scenario": "create_item"}'

# Simulate column status update
curl -X POST http://localhost:3000/simulate \
  -H "Content-Type: application/json" \
  -d '{"scenario": "update_column_status"}'

# Simulate comment posted
curl -X POST http://localhost:3000/simulate \
  -H "Content-Type: application/json" \
  -d '{"scenario": "create_update"}'

# ──────────────────────────────────────────────

# Test with secret token (if WEBHOOK_SECRET_TOKEN is set)
curl -X POST "http://localhost:3000/webhook/monday?token=your-secret-token-here" \
  -H "Content-Type: application/json" \
  -d '{"challenge": "test-123"}'

# Test unauthorized (wrong token)
curl -X POST "http://localhost:3000/webhook/monday?token=wrong-token" \
  -H "Content-Type: application/json" \
  -d '{"challenge": "test-123"}'
# Expected: 401 {"error":"Unauthorized"}
```

---

## 15. Expose Locally to Monday.com (Optional)

To register this server in an actual Monday.com board, expose it publicly:

```bash
# Using ngrok
bun x ngrok http 3000

# Your URL will look like: https://abc123.ngrok.io
# Register: https://abc123.ngrok.io/webhook/monday
# In Monday.com: Integrations → Webhooks → paste URL
```

---

## 16. Important Notes for the Coder

1. **Always handle `challenge` before anything else** — check for `body.challenge` as the very first condition in the webhook route
2. **`columnValues` is always `{}`** on `create_pulse` — add a TODO comment noting a GraphQL follow-up call is needed using `pulseId`
3. **Return 200 fast** — Monday retries for 30 minutes on non-2xx; don't do heavy processing before responding
4. **No HMAC** — Monday standard webhooks have no signature; the secret token in query string is the only protection available
5. **`pulseId` = item ID** — Monday uses `pulseId` internally; it's the same as `itemId` in the GraphQL API
6. **`event.type` is the source of truth** — always branch on this field, not the presence of other fields
