/** Hardcoded owner identity for talent management, roster attribution, and continuity policy scope. */

export const STUDIO_CONFIG = {
  OWNER_IDENTITY: "Kym The CEO",
  AGENCY_ROYALTY_RATE: 0.1,
} as const;

export const MANAGER_HANDLE = STUDIO_CONFIG.OWNER_IDENTITY;
export type ManagerHandle = typeof MANAGER_HANDLE;

export interface OwnerContext {
  readonly managerHandle: ManagerHandle;
}

export function getOwnerIdentity(): OwnerContext {
  return { managerHandle: MANAGER_HANDLE };
}

/** Alias for application layers expecting an explicit factory name. */
export function createOwnerContext(): OwnerContext {
  return getOwnerIdentity();
}
