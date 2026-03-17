import { MondayEvent } from "../types/monday";
import { logger } from "../utils/logger";

export function handleCreateItem(event: MondayEvent) {
  logger.handler(`Creating/Restoring item: ${event.pulseName} (ID: ${event.pulseId})`, {
    boardId: event.boardId,
    groupId: event.groupId,
  });

  // TODO: Follow-up with GraphQL call to fetch full item data
  // Monday.com's create_pulse event always sends empty columnValues: {}
  // Reference: pulseId is the itemId for GraphQL API
  logger.info(`TODO: Fetch column values for pulseId: ${event.pulseId} from board: ${event.boardId}`);
}
