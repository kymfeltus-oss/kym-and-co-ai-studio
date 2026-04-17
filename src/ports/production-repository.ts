import type { Production } from "@lib/domain/models";

export interface ProductionRepository {
  findById(id: string): Promise<Production | null>;
}
