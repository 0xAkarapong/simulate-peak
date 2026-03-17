export interface MondayEvent {
  userId: number;
  originalTriggerUuid?: string | null;
  boardId: number;
  pulseId: number;
  pulseName?: string;
  groupId?: string;
  groupName?: string;
  groupColor?: string;
  isTopGroup?: boolean;
  columnValues?: Record<string, any>;
  app: string;
  type: string;
  triggerTime: string;
  subscriptionId: number;
  triggerUuid: string;
  // Specific fields for column updates
  columnId?: string;
  columnType?: string;
  columnTitle?: string;
  value?: any;
  previousValue?: any;
  changedAt?: number;
  // Specific fields for updates/comments
  updateId?: number;
  body?: string;
  // Specific fields for subitems
  parentItemId?: number;
  parentItemBoardId?: number;
}

export interface WebhookPayload {
  challenge?: string;
  event?: MondayEvent;
}
