import { MondayEvent } from "../types/monday";
import { logger } from "../utils/logger";

export function handleDeleteItem(event: MondayEvent) {
  logger.handler(`Deleting item: ${event.pulseName} (ID: ${event.pulseId}) from Board: ${event.boardId}`);
}
