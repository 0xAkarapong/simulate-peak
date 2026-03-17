import { Elysia } from "elysia";
import { webhookRoute } from "./routes/webhook";
import { simulateRoute } from "./routes/simulate";
import { logger } from "./utils/logger";

export const PORT = Number(process.env.PORT ?? 3000);

const startTime = Date.now();

const app = new Elysia()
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
