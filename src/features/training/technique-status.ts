import type { Technique } from "./data";

export function techniqueStatusClass(status: Technique["status"]): string {
  if (status === "Dominada") return "is-mastered";
  if (status === "Por aprender") return "is-waiting";
  return "";
}
