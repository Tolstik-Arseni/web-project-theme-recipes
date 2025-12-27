export const USER_ROLES = ['UNKNOWN', 'USER', 'ADMIN'] as const;
export type UserRole = (typeof USER_ROLES)[number];
