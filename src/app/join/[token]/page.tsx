import { Suspense } from "react";
import JoinClient from "./JoinClient";

async function Resolve({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <JoinClient token={token} />;
}

export default function JoinPage({ params }: PageProps<"/join/[token]">) {
  return (
    <Suspense fallback={<div className="wrap center"><p className="muted">Loading invite…</p></div>}>
      <Resolve params={params} />
    </Suspense>
  );
}
