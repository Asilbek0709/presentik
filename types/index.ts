export type SceneId = "intro" | "universe" | "shooting" | "constellation" | "final";

export interface Point {
  x: number;
  y: number;
}

export interface Question {
  id: number;
  category: string;
  question: string;
}
