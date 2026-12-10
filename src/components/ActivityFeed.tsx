import type { Commitment, Profile, ScoreEvent } from "@/lib/types";

const label = { complete: "kept", missed: "missed", peer_verified: "peer verified" } as const;

export default function ActivityFeed({ events, commitments, profiles, userId }: {
  events: ScoreEvent[]; commitments: Commitment[]; profiles: Record<string, Profile>; userId: string;
}) {
  if (events.length === 0) return <p className="muted">No score changes yet. Resolve a promise to see it here.</p>;
  const byId = Object.fromEntries(commitments.map((c) => [c.id, c]));
  return (
    <ul className="feed">
      {events.slice(0, 15).map((e) => (
        <li key={e.id}>
          <span>
            {e.user_id === userId ? "You" : profiles[e.user_id]?.display_name ?? "Member"} {label[e.kind]} “{byId[e.commitment_id]?.title ?? "a promise"}”
          </span>
          <span className={e.delta > 0 ? "plus" : "minus"}>{e.delta > 0 ? `+${e.delta}` : e.delta}</span>
        </li>
      ))}
    </ul>
  );
}
