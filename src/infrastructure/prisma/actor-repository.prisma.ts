import { prisma } from "@/lib/prisma";
import { mapPrismaActorToDomain } from "@/lib/mapping/prisma-mapping";
import type { OwnerContext } from "@lib/config/identity";
import type { ActorRepository } from "@/ports/actor-repository";
import type { AIActor } from "@lib/domain/models";

export function createPrismaActorRepository(): ActorRepository {
  return {
    async findByIdForOwner(actorId: string, owner: OwnerContext): Promise<AIActor | null> {
      const row = await prisma.aiActor.findFirst({
        where: {
          id: actorId,
          managedBy: owner.managerHandle,
        },
      });
      return row ? mapPrismaActorToDomain(row) : null;
    },
  };
}
