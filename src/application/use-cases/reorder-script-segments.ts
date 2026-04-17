import { reorderScriptSegments as reorder } from "@lib/use-cases/script";
import { createPrismaStudioRepository } from "@lib/persistence/prisma-studio-repo";
import type { Result } from "@/lib/application/result";

export interface ReorderScriptSegmentsInput {
  productionId: string;
  orderedSegmentIds: string[];
}

export async function reorderScriptSegments(input: ReorderScriptSegmentsInput): Promise<Result<null>> {
  const studio = createPrismaStudioRepository();
  return reorder({ studio }, input);
}
