export type Circle = { id: string; name: string; owner_id: string; invite_token: string; personal: boolean; created_at: string };
export type Member = { circle_id: string; user_id: string; joined_at: string };
export type Profile = { id: string; display_name: string };
export type Commitment = {
  id: string; circle_id: string; owner_id: string; title: string; due_at: string | null;
  status: "open" | "completed" | "missed"; proof_path: string | null; peer_verified_by: string | null;
  created_at: string; resolved_at: string | null;
};
export type ScoreEvent = {
  id: string; circle_id: string; user_id: string; commitment_id: string;
  kind: "complete" | "missed" | "peer_verified"; delta: number; created_at: string;
};

export const BASE_SCORE = 700;
export function scoreFor(events: ScoreEvent[], userId: string): number {
  const sum = events.filter((e) => e.user_id === userId).reduce((a, e) => a + e.delta, 0);
  return Math.min(850, Math.max(300, BASE_SCORE + sum));
}
