import { createPrismaStudioRepository } from "@lib/persistence/prisma-studio-repo";
import type { ProductionRepository } from "@/ports/production-repository";

export function createPrismaProductionRepository(): ProductionRepository {
  const studio = createPrismaStudioRepository();
  return {
    findById: (id) => studio.findProductionById(id),
  };
}
