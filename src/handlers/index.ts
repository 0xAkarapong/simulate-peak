import { MondayEvent } from "../types/monday";
import { logger } from "../utils/logger";
import { handleCreateItem } from "./createItem";
import { handleUpdateColumn } from "./updateColumn";
import { handleDeleteItem } from "./deleteItem";
import { handleCreateUpdate } from "./createUpdate";

export function routeEvent(event: MondayEvent): void {
  switch (event.type) {
    case "create_pulse":
    case "update_pulse_name":
    case "restore_pulse":
    case "move_pulse_to_board":
      return handleCreateItem(event);
    case "delete_pulse":
      return handleDeleteItem(event);
    case "update_column_value":
    case "update_status_column_value":
    case "update_date_column_value":
    case "update_text_column_value":
    case "update_people_column_value":
    case "update_name_column_value":
      return handleUpdateColumn(event);
    case "create_update":
    case "edit_update":
    case "delete_update":
      return handleCreateUpdate(event);
    case "create_subitem":
    case "delete_subitem":
      // Reuse createItem, but maybe log as subitem
      return handleCreateItem(event);
    default:
      logger.warn(`Unhandled event type: ${event.type}`);
  }
}
