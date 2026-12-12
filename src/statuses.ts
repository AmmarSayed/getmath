// The validation statuses a page can have, and the label each one shows. A published lesson shows none.
export const statuses = ["technical-test", "ai-reviewed"] as const;

export type Status = (typeof statuses)[number];

export const statusLabels: Record<Status, string | null> = {
  "technical-test": "Technical test, not a lesson",
  "ai-reviewed": null,
};
