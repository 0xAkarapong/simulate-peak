import { Elysia, t } from "elysia";
import { WebhookBodySchema } from "../schemas/monday";
import { validateSecretToken } from "../utils/security";
import { routeEvent } from "../handlers";
import { logger } from "../utils/logger";

export const webhookRoute = new Elysia().post(
  "/webhook/monday",
  ({ body, query, set, request }) => {
    // 1. Log incoming request (safe for debugging)
    logger.info("Incoming Webhook Request", { 
      method: request.method,
      url: request.url,
      headers: Object.fromEntries(request.headers.entries()),
      body, 
      query 
    });

    // 2. Handle Challenge Handshake FIRST (as per PRD Section 16.1)
    if (body && typeof body === 'object' && "challenge" in body) {
      logger.challenge(`Echoing back challenge: ${body.challenge}`);
      return { challenge: body.challenge };
    }

    // 3. Validate Secret Token for all other events
    const token = query.token;
    const envSecret = process.env.WEBHOOK_SECRET_TOKEN;

    if (!validateSecretToken(token, envSecret)) {
      logger.error("Unauthorized webhook access", { queryToken: token });
      set.status = 401;
      return { error: "Unauthorized" };
    }

    // 4. Extract and Route Event
    if ("event" in body) {
      const event = body.event;
      logger.info(`Received event: ${event.type}`, {
        pulseId: event.pulseId,
        boardId: event.boardId,
      });

      // Process event (can be async, but PRD says return 200 fast)
      routeEvent(event);

      return { status: "received", type: event.type };
    }

    // 5. Fallback for invalid payload
    set.status = 400;
    return { error: "Invalid payload" };
  },
  {
    body: WebhookBodySchema,
    query: t.Object({
      token: t.Optional(t.String()),
    }),
  }
);
