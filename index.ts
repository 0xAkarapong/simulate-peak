import { Elysia } from "elysia";
import { webhookRoute } from "./src/routes/webhook";
import { simulateRoute } from "./src/routes/simulate";
import { logger } from "./src/utils/logger";

export const PORT = Number(process.env.PORT ?? 3000);

const startTime = Date.now();

const app = new Elysia()
  .get("/", () => "Monday Webhook Receiver is running!")
  // Add a root handler for challenge that echoes whatever POSTed
  .post("/", ({ body }) => {
    if (body && typeof body === "object" && "challenge" in body) {
      return body;
    }
    return { status: "ignored", message: "Use /webhook/monday for events" };
  })
  .use(webhookRoute)
  .use(simulateRoute)
  .get("/health", () => {
    return {
      status: "ok",
      uptime: (Date.now() - startTime) / 1000,
      timestamp: new Date().toISOString(),
    };
  });

const isVercel = process.env.VERCEL === '1' || !!process.env.VERCEL;

if (!isVercel) {
  app.listen(PORT);
  logger.info(`🦊 Monday Webhook Receiver running at http://localhost:${PORT}`);
}

export default app;
