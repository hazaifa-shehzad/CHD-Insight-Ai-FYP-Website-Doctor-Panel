import type { z } from "zod";
import type { resultSchema } from "@/features/results/api/results.api";

/** Exactly what the server must send. There is no confidence and no explanation. */
export type AnalysisResult = z.infer<typeof resultSchema>;
export type PredictionLabel = AnalysisResult["prediction"];
