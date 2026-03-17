import { t } from "elysia";

export const MondayEventSchema = t.Object({
  userId: t.Number(),
  originalTriggerUuid: t.Optional(t.Union([t.String(), t.Null()])),
  boardId: t.Number(),
  pulseId: t.Number(),
  pulseName: t.Optional(t.String()),
  groupId: t.Optional(t.String()),
  groupName: t.Optional(t.String()),
  groupColor: t.Optional(t.String()),
  isTopGroup: t.Optional(t.Boolean()),
  columnValues: t.Optional(t.Any()),
  app: t.String(),
  type: t.String(),
  triggerTime: t.String(),
  subscriptionId: t.Number(),
  triggerUuid: t.String(),
  // Specific fields for column updates
  columnId: t.Optional(t.String()),
  columnType: t.Optional(t.String()),
  columnTitle: t.Optional(t.String()),
  value: t.Optional(t.Any()),
  previousValue: t.Optional(t.Any()),
  changedAt: t.Optional(t.Number()),
  // Specific fields for updates/comments
  updateId: t.Optional(t.Number()),
  body: t.Optional(t.String()),
  // Specific fields for subitems
  parentItemId: t.Optional(t.Number()),
  parentItemBoardId: t.Optional(t.Number()),
});

export const ChallengeSchema = t.Object({
  challenge: t.String(),
});

export const WebhookBodySchema = t.Union([
  ChallengeSchema,
  t.Object({
    event: MondayEventSchema,
  }),
]);

export const SimulateBodySchema = t.Object({
  scenario: t.String(),
});
