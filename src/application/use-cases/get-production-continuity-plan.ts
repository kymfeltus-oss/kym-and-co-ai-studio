import { getProductionContinuityPlan as getPlan } from "@lib/use-cases/continuity";
import { createPrismaStudioRepository } from "@lib/persistence/prisma-studio-repo";
import type { Result } from "@/lib/application/result";
import type { ProductionContinuityPlan } from "@lib/domain/production-models";

export async function getProductionContinuityPlan(productionId: string): Promise<Result<ProductionContinuityPlan>> {
  const studio = createPrismaStudioRepository();
  return getPlan({ studio }, productionId);
}
