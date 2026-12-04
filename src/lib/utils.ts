import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function selectedClass<T>(value: T, current: T): string {
  return value === current ? "is-selected" : "";
}
