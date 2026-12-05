import { z } from "zod";

import {
  buildInitialClassNotes,
  buildInitialSessions,
  initialTechniques,
  type Technique,
} from "./data";

const techniqueStatusSchema = z.enum(["Dominada", "En práctica", "Por aprender"]);

export const techniqueVideoSchema = z.object({
  id: z.string().regex(/^[A-Za-z0-9_-]{11}$/),
  title: z.string().trim().max(200).default(""),
});

export const techniqueSchema = z.object({
  id: z.number().int().nonnegative(),
  name: z.string().trim().min(1).max(120),
  category: z.string().trim().min(1).max(60),
  position: z.string().trim().min(1).max(60),
  status: techniqueStatusSchema,
  progress: z.number().int().min(0).max(100),
  sessions: z.number().int().min(0).max(100_000),
  description: z.string().max(2_000),
  steps: z.array(z.string().max(500)).max(20),
  videos: z.array(techniqueVideoSchema).max(10).default([]),
});

export const sessionSchema = z.object({
  id: z.number().int().nonnegative(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  title: z.string().trim().min(1).max(120),
  type: z.string().trim().min(1).max(40),
  duration: z.number().int().min(1).max(600),
  techniques: z.array(z.string().max(120)).max(20),
  note: z.string().max(2_000),
});

export const classNoteSchema = z.object({
  id: z.number().int().nonnegative(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  type: z.enum(["Gi", "No-Gi", "Open mat"]),
  title: z.string().trim().max(120).default(""),
  body: z.string().max(8_000),
});

export const gamePlanSchema = z.object({
  title: z.string().max(120),
  choices: z.array(z.string().max(120)).max(10),
  notes: z.array(z.string().max(2_000)).max(10),
});

export const trainingStateSchema = z.object({
  version: z.literal(1),
  techniques: z.array(techniqueSchema).max(100),
  sessions: z.array(sessionSchema).max(2_000),
  classNotes: z.array(classNoteSchema).max(500).default([]),
  joined: z.array(z.number().int().nonnegative()).max(50),
  gamePlan: gamePlanSchema,
});

export type GamePlan = z.infer<typeof gamePlanSchema>;
export type TrainingState = z.infer<typeof trainingStateSchema>;

/**
 * Storage seam for a browser profile. The Netlify Blobs implementation lives in
 * `src/server/training-repository.ts`; tests use an in-memory double.
 */
export type TrainingRepository = {
  load(profileId: string): Promise<TrainingState>;
  save(profileId: string, state: TrainingState): Promise<void>;
};

export function emptyGamePlan(): GamePlan {
  return { title: "", choices: [], notes: [] };
}

function cloneTechnique(technique: Technique): Technique {
  return {
    ...technique,
    steps: [...technique.steps],
    videos: technique.videos.map((video) => ({ ...video })),
  };
}

/** First-run state for a profile that has never been saved. */
export function seedState(today: Date = new Date()): TrainingState {
  return {
    version: 1,
    techniques: initialTechniques.map(cloneTechnique),
    sessions: buildInitialSessions(today),
    classNotes: buildInitialClassNotes(today),
    joined: [],
    gamePlan: emptyGamePlan(),
  };
}
