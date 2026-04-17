import { describe, expect, it } from "vitest";

import { MANAGER_HANDLE, STUDIO_CONFIG, createOwnerContext, getOwnerIdentity } from "./identity";

describe("owner identity", () => {
  it("locks manager handle for talent scope", () => {
    expect(createOwnerContext().managerHandle).toBe(MANAGER_HANDLE);
    expect(getOwnerIdentity().managerHandle).toBe(MANAGER_HANDLE);
  });

  it("exposes studio config aligned with CFO constraints", () => {
    expect(STUDIO_CONFIG.OWNER_IDENTITY).toBe(MANAGER_HANDLE);
    expect(STUDIO_CONFIG.AGENCY_ROYALTY_RATE).toBe(0.1);
  });
});
