import { MondayEvent } from "../types/monday";
import { logger } from "../utils/logger";

export function handleCreateUpdate(event: MondayEvent) {
  logger.handler(`Comment/Update: ${event.type} (Update ID: ${event.updateId})`, {
    pulseId: event.pulseId,
    body: event.body,
  });
}
