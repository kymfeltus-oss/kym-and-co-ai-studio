import type { ScriptSegment } from "@lib/domain/production-models";

export interface ScriptSegmentRepository {
  listByProductionOrdered(productionId: string): Promise<ScriptSegment[]>;
  createNextInSequence(input: {
    productionId: string;
    dialogue: string;
    emotion: string;
    lipSyncCue: string | null;
  }): Promise<ScriptSegment>;
  replaceSequenceOrder(productionId: string, orderedSegmentIds: string[]): Promise<void>;
}
