import { Elysia } from "elysia";
import { SimulateBodySchema } from "../schemas/monday";
import { logger } from "../utils/logger";

const PORT = Number(process.env.PORT ?? 3000);
const TOKEN = process.env.WEBHOOK_SECRET_TOKEN;

const payloads: Record<string, any> = {
  create_item: {
    event: {
      userId: 9603417,
      originalTriggerUuid: null,
      boardId: 1771812698,
      pulseId: 1772099344,
      pulseName: "New task item",
      groupId: "topics",
      groupName: "Group Title",
      groupColor: "#579bfc",
      isTopGroup: true,
      columnValues: {},
      app: "monday",
      type: "create_pulse",
      triggerTime: "2025-01-15T09:07:28.210Z",
      subscriptionId: 73759690,
      triggerUuid: "b5ed2e17c530f43668de130142445cba",
    },
  },
  update_column_status: {
    event: {
      userId: 9603417,
      originalTriggerUuid: null,
      boardId: 1771812698,
      pulseId: 1771812728,
      pulseName: "My item",
      columnId: "status",
      columnType: "color",
      columnTitle: "Status",
      value: {
        label: {
          index: 3,
          text: "Done",
          style: {
            color: "#0086c0",
            border: "#3DB0DF",
            var_name: "blue-links",
          },
        },
        post_id: null,
      },
      previousValue: null,
      changedAt: 1633944017.473193,
      isTopGroup: true,
      app: "monday",
      type: "update_column_value",
      triggerTime: "2025-01-15T09:20:18.022Z",
      subscriptionId: 73761176,
      triggerUuid: "504b2eb76c80f672a18f892c0f700e41",
    },
  },
  create_update: {
    event: {
      userId: 9603417,
      boardId: 1771812698,
      pulseId: 1772099344,
      pulseName: "My item",
      updateId: 123456789,
      body: "This is a comment",
      app: "monday",
      type: "create_update",
      triggerTime: "2025-01-15T10:00:00.000Z",
      subscriptionId: 73759690,
      triggerUuid: "aabbccdd11223344",
    },
  },
  create_subitem: {
    event: {
      userId: 9603417,
      boardId: 1771812698,
      pulseId: 9988776655,
      pulseName: "Sub task",
      parentItemId: 1772099344,
      parentItemBoardId: 1771812698,
      app: "monday",
      type: "create_subitem",
      triggerTime: "2025-01-15T10:05:00.000Z",
      subscriptionId: 73759690,
      triggerUuid: "subitem-uuid-here",
    },
  },
  challenge: {
    challenge: "test-challenge-abc123",
  },
};

export const simulateRoute = new Elysia().post(
  "/simulate",
  async ({ body, set, request }) => {
    const { scenario } = body;
    const payload = payloads[scenario];

    if (!payload) {
      set.status = 404;
      return { error: `Scenario "${scenario}" not found` };
    }

    logger.simulate(`Simulating scenario: ${scenario}`);

    const url = new URL(request.url);
    const protocol = url.protocol;
    const host = url.host;
    const webhookUrl = `${protocol}//${host}/webhook/monday${TOKEN ? `?token=${TOKEN}` : ""}`;

    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      return {
        simulated: scenario,
        webhookResponse: data,
      };
    } catch (err: any) {
      logger.error(`Simulation failed: ${err.message}`);
      set.status = 500;
      return { error: "Failed to post to webhook", details: err.message };
    }
  },
  {
    body: SimulateBodySchema,
  }
);
