"use client";

import { useMemo, useState, useTransition } from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";

import { configureSceneAction, type StudioActorCard, type StudioSceneRow } from "@/app/studio/actions";
import {
  CAMERA_ANGLES,
  LIGHTING_PRESETS,
  type CameraAngle,
  type LightingPreset,
} from "@lib/domain/continuity-presets";
import type { AspectRatio } from "@lib/domain/models";
import { validateCameraForAspectRatio } from "@/lib/validation/scene-aspect-policy";

const DEFAULT_LIGHTING: LightingPreset = LIGHTING_PRESETS[0];
const DEFAULT_CAMERA: CameraAngle = CAMERA_ANGLES[0];

interface ContinuityConsoleProps {
  productionId: string;
  aspectRatio: AspectRatio;
  actors: StudioActorCard[];
  scenes: StudioSceneRow[];
}

export function ContinuityConsole({ productionId, aspectRatio, actors, scenes }: ContinuityConsoleProps) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [sceneNumber, setSceneNumber] = useState(1);
  const [actorId, setActorId] = useState(actors[0]?.id ?? "");
  const [lighting, setLighting] = useState<LightingPreset>(DEFAULT_LIGHTING);
  const [camera, setCamera] = useState<CameraAngle>(DEFAULT_CAMERA);

  const liveCheck = useMemo(
    () => validateCameraForAspectRatio(aspectRatio, camera),
    [aspectRatio, camera],
  );

  return (
    <div className="mx-auto max-w-lg space-y-6 sm:max-w-2xl">
      <section className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-4 sm:p-5">
        <h2 className="text-sm font-semibold text-neutral-200">Map scene continuity</h2>
        <p className="mt-1 text-xs text-neutral-500">
          Bind lighting and camera to a roster actor. Identity anchors (model seed and voice ID) stay read-only on the
          server.
        </p>

        <form
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setMessage(null);
            setError(null);
            if (!actorId) {
              setError("Select an actor.");
              return;
            }
            startTransition(() => {
              void (async () => {
                const res = await configureSceneAction(productionId, {
                  sceneNumber,
                  actorId,
                  lightingPreset: lighting,
                  cameraAngle: camera,
                });
                if (!res.ok) setError(res.message);
                else setMessage("Scene saved.");
              })();
            });
          }}
        >
          <label className="block">
            <span className="mb-1 block text-xs text-neutral-400">Scene number</span>
            <input
              type="number"
              min={1}
              value={sceneNumber}
              onChange={(e) => {
                setSceneNumber(Number(e.target.value));
              }}
              className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2.5 text-sm"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-neutral-400">Actor</span>
            <select
              value={actorId}
              onChange={(e) => {
                setActorId(e.target.value);
              }}
              className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2.5 text-sm"
            >
              <option value="">Choose actor</option>
              {actors.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-neutral-400">Lighting</span>
            <select
              value={lighting}
              onChange={(e) => {
                setLighting(e.target.value as LightingPreset);
              }}
              className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2.5 text-sm"
            >
              {LIGHTING_PRESETS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-neutral-400">Camera</span>
            <select
              value={camera}
              onChange={(e) => {
                setCamera(e.target.value as CameraAngle);
              }}
              className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2.5 text-sm"
            >
              {CAMERA_ANGLES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>

          <div
            className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
              liveCheck.ok
                ? "border-emerald-500/30 bg-emerald-500/5 text-emerald-200/90"
                : "border-amber-500/35 bg-amber-500/10 text-amber-100"
            }`}
          >
            {liveCheck.ok ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden />
            )}
            <div>
              <p className="font-medium">Aspect check ({aspectRatio})</p>
              {liveCheck.ok ? (
                <p className="text-emerald-200/80">Camera choice is compatible with this deliverable.</p>
              ) : (
                <p>{liveCheck.error.message}</p>
              )}
            </div>
          </div>

          {error ? <p className="text-sm text-red-400">{error}</p> : null}
          {message ? <p className="text-sm text-emerald-400">{message}</p> : null}

          <button
            type="submit"
            disabled={pending || !liveCheck.ok}
            className="min-h-[44px] w-full rounded-lg bg-amber-500/90 px-4 py-2.5 text-sm font-semibold text-neutral-950 hover:bg-amber-400 disabled:opacity-40"
          >
            {pending ? "Saving…" : "Save scene mapping"}
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-neutral-800 bg-neutral-900/40 p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Configured scenes</h3>
        {scenes.length === 0 ? (
          <p className="mt-2 text-sm text-neutral-500">No scenes yet.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm">
            {scenes.map((s) => (
              <li key={s.sceneId} className="rounded-lg border border-neutral-800/80 bg-neutral-950/50 px-3 py-2">
                <span className="font-medium text-neutral-200">Scene {s.sceneNumber}</span>
                <span className="text-neutral-500"> — {s.actorName}</span>
                <p className="text-xs text-neutral-400">
                  {s.lightingPreset} · {s.cameraAngle}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
