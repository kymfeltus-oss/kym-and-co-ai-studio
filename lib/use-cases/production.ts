import { z } from "zod";

import { getSupabaseServer } from "@/lib/supabase/server";

import { STUDIO_CONFIG } from "../config/identity";
import type { Production, ProductionKind } from "../domain/models";
import { TABLES, mapProductionRowToDomain, type ProductionRow } from "../domain/mappers";
import { displayRatioToPrisma } from "../prisma/aspect-ratio-map";
import { requireAspectRatio } from "../domain/validation";

const createProductionSchema = z.object({
  title: z.string().min(1),
  aspect_ratio: z.string(),
  kind: z.enum(["short_vertical", "widescreen_film", "square_ad"]),
});

export interface CreateProductionDraftInput {
  title: string;
  aspect_ratio: string;
  kind: ProductionKind;
}

export async function createProductionDraft(input: CreateProductionDraftInput): Promise<Production> {
  const parsed = createProductionSchema.parse(input);
  const aspect_ratio = requireAspectRatio(parsed.aspect_ratio);

  const supabase = getSupabaseServer();
  const response = await supabase
    .from(TABLES.productions)
    .insert({
      title: parsed.title,
      aspect_ratio: displayRatioToPrisma(aspect_ratio),
      kind: parsed.kind,
      owner_handle: STUDIO_CONFIG.OWNER_IDENTITY,
    })
    .select("*")
    .single();

  if (response.error) throw response.error;
  const data = response.data as ProductionRow;
  return mapProductionRowToDomain(data);
}
