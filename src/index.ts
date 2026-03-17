import { Elysia } from "elysia";
import { webhookRoute } from "./routes/webhook";
import { simulateRoute } from "./routes/simulate";
import { logger } from "./utils/logger";

export const PORT = Number(process.env.PORT ?? 3000);

const app = new Elysia()
  .use(webhookRoute)
  .use(simulateRoute)
  .get("/health", () => {
    return {
      status: "ok",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    };
  });

if (typeof process !== "undefined" && !process.env.VERCEL) {
  app.listen(PORT);
  logger.info(`🦊 Monday Webhook Receiver running at http://localhost:${PORT}`);
}

export default app;
