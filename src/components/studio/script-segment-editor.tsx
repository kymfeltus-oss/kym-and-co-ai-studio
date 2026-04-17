"use client";

import {
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChevronDown, ChevronUp, GripVertical } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

import {
  addScriptSegmentAction,
  reorderScriptSegmentsAction,
  type StudioScriptSegment,
} from "@/app/studio/actions";
import { EMOTION_PRESETS, LIP_SYNC_OPTIONS } from "@/lib/studio/ui-presets";

const DEFAULT_EMOTION = EMOTION_PRESETS[0];

function SortableRow({
  segment,
  onMoveUp,
  onMoveDown,
  canUp,
  canDown,
}: {
  segment: StudioScriptSegment;
  onMoveUp: () => void;
  onMoveDown: () => void;
  canUp: boolean;
  canDown: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: segment.id,
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.88 : 1,
  };

  const lineLabel = String(segment.sequenceNumber);

  return (
    <li
      ref={setNodeRef}
      style={style}
      className="flex flex-col gap-2 rounded-xl border border-neutral-800 bg-neutral-900/50 p-3 sm:flex-row sm:items-stretch"
    >
      <div className="flex gap-2 sm:flex-col sm:items-center sm:justify-center sm:border-r sm:border-neutral-800 sm:pr-2">
        <button
          type="button"
          className="touch-none rounded-md p-2 text-neutral-500 hover:bg-neutral-800 hover:text-neutral-200"
          {...attributes}
          {...listeners}
          aria-label={`Drag to reorder line ${lineLabel}`}
        >
          <GripVertical className="h-5 w-5" />
        </button>
        <div className="flex gap-1 sm:flex-col">
          <button
            type="button"
            disabled={!canUp}
            onClick={onMoveUp}
            className="rounded-md p-2 text-neutral-500 hover:bg-neutral-800 disabled:opacity-30"
            aria-label="Move line up"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={!canDown}
            onClick={onMoveDown}
            className="rounded-md p-2 text-neutral-500 hover:bg-neutral-800 disabled:opacity-30"
            aria-label="Move line down"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-500/90">
            Line {segment.sequenceNumber}
          </span>
          <span className="text-xs text-neutral-500">{segment.emotion}</span>
        </div>
        <p className="mt-1 whitespace-pre-wrap text-sm text-neutral-100">{segment.dialogue}</p>
        {segment.lipSyncCue ? (
          <p className="mt-1 text-[11px] text-neutral-500">Lip sync: {segment.lipSyncCue}</p>
        ) : null}
      </div>
    </li>
  );
}

export function ScriptSegmentEditor({
  productionId,
  initialSegments,
}: {
  productionId: string;
  initialSegments: StudioScriptSegment[];
}) {
  const router = useRouter();
  const [segments, setSegments] = useState(initialSegments);
  const [pending, startTransition] = useTransition();
  const [addError, setAddError] = useState<string | null>(null);

  useEffect(() => {
    setSegments(initialSegments);
  }, [initialSegments]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  async function persistOrder(next: StudioScriptSegment[]) {
    const res = await reorderScriptSegmentsAction(
      productionId,
      next.map((s) => s.id),
    );
    if (!res.ok) {
      router.refresh();
      return;
    }
    router.refresh();
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = segments.findIndex((s) => s.id === active.id);
    const newIndex = segments.findIndex((s) => s.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    const next = arrayMove(segments, oldIndex, newIndex);
    setSegments(next);
    startTransition(() => {
      void persistOrder(next);
    });
  }

  function moveIndex(index: number, dir: -1 | 1) {
    const j = index + dir;
    if (j < 0 || j >= segments.length) return;
    const next = arrayMove(segments, index, j);
    setSegments(next);
    startTransition(() => {
      void persistOrder(next);
    });
  }

  return (
    <div className="mx-auto max-w-lg space-y-6 sm:max-w-2xl">
      <section className="rounded-xl border border-neutral-800 bg-neutral-900/40 p-4">
        <h2 className="text-sm font-semibold text-neutral-200">Script lines</h2>
        <p className="mt-1 text-xs text-neutral-500">
          Drag to reorder. Order is saved for deterministic rendering. Use arrows on small screens.
        </p>
        {segments.length === 0 ? (
          <p className="mt-4 text-sm text-neutral-500">No lines yet — add dialogue below.</p>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={segments.map((s) => s.id)} strategy={verticalListSortingStrategy}>
              <ul className="mt-4 space-y-3">
                {segments.map((seg, index) => (
                  <SortableRow
                    key={seg.id}
                    segment={seg}
                    canUp={index > 0}
                    canDown={index < segments.length - 1}
                    onMoveUp={() => {
                      moveIndex(index, -1);
                    }}
                    onMoveDown={() => {
                      moveIndex(index, 1);
                    }}
                  />
                ))}
              </ul>
            </SortableContext>
          </DndContext>
        )}
      </section>

      <section className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-4 sm:p-5">
        <h3 className="text-sm font-semibold text-neutral-200">Add line</h3>
        <form
          className="mt-4 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            setAddError(null);
            const fd = new FormData(e.currentTarget);
            const dialogueRaw = fd.get("dialogue");
            const dialogue = typeof dialogueRaw === "string" ? dialogueRaw.trim() : "";
            const emotionRaw = fd.get("emotion");
            const emotion = typeof emotionRaw === "string" ? emotionRaw : DEFAULT_EMOTION;
            const lipRaw = fd.get("lip_sync");
            const lip = typeof lipRaw === "string" ? lipRaw.trim() : "";
            if (!dialogue) {
              setAddError("Enter dialogue.");
              return;
            }
            startTransition(() => {
              void (async () => {
                const res = await addScriptSegmentAction(productionId, {
                  dialogue,
                  emotion: emotion || DEFAULT_EMOTION,
                  lipSyncCue: lip.length > 0 ? lip : null,
                });
                if (!res.ok) setAddError(res.message);
                else {
                  e.currentTarget.reset();
                  router.refresh();
                }
              })();
            });
          }}
        >
          <label className="block">
            <span className="mb-1 block text-xs text-neutral-400">Dialogue</span>
            <textarea
              name="dialogue"
              required
              rows={4}
              placeholder="Type the line for this segment."
              className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2.5 text-sm text-neutral-100 placeholder:text-neutral-600 focus:border-amber-500/50 focus:outline-none focus:ring-1 focus:ring-amber-500/40"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs text-neutral-400">Emotion</span>
              <select
                name="emotion"
                defaultValue={DEFAULT_EMOTION}
                className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2.5 text-sm"
              >
                {EMOTION_PRESETS.map((em) => (
                  <option key={em} value={em}>
                    {em}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-neutral-400">Lip sync cue</span>
              <select name="lip_sync" className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2.5 text-sm">
                {LIP_SYNC_OPTIONS.map((o) => (
                  <option key={o.label} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {addError ? <p className="text-sm text-red-400">{addError}</p> : null}
          <button
            type="submit"
            disabled={pending}
            className="min-h-[44px] w-full rounded-lg bg-amber-500/90 px-4 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-amber-400 disabled:opacity-50"
          >
            {pending ? "Adding…" : "Add line"}
          </button>
        </form>
      </section>
    </div>
  );
}
