import { MondayEvent } from "../types/monday";
import { logger } from "../utils/logger";

export function handleUpdateColumn(event: MondayEvent) {
  logger.handler(`Column updated: ${event.columnTitle} (ID: ${event.columnId})`, {
    pulseId: event.pulseId,
    columnType: event.columnType,
    previousValue: event.previousValue,
    newValue: event.value,
    changedAt: event.changedAt,
  });
}
