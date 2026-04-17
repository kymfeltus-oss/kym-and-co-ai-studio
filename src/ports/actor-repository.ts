import type { OwnerContext } from "@lib/config/identity";
import type { AIActor } from "@lib/domain/models";

export interface ActorRepository {
  findByIdForOwner(actorId: string, owner: OwnerContext): Promise<AIActor | null>;
}
