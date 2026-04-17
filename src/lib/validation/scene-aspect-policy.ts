import { ApplicationFailure } from "@/lib/application/application-failure";
import { fail, ok, type Result } from "@/lib/application/result";
import type { AspectRatio } from "@lib/domain/models";
import type { CameraAngle } from "@lib/domain/continuity-presets";

/** Wide landscape-style framing is discouraged on vertical-first deliverables. */
export function validateCameraForAspectRatio(aspect: AspectRatio, camera: CameraAngle): Result<null> {
  if (aspect === "9:16" && camera === "Full Wide") {
    return fail(
      new ApplicationFailure(
        "policy",
        "Full Wide coverage is reserved for wider aspect ratios; use vertical-friendly framing instead.",
      ),
    );
  }
  return ok(null);
}
