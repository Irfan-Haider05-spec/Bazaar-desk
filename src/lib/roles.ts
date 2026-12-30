export const ROLES = ["SELLER", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];
