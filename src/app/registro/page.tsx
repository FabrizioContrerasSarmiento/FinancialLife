import { Suspense } from "react";
import { permanentRedirect } from "next/navigation";
import { safeDestination } from "@/lib/errors";

async function RegistrationRedirect({ searchParams }: PageProps<"/registro">) {
  const query = await searchParams;
  const nextValue = Array.isArray(query.next) ? query.next[0] : query.next;
  const params = new URLSearchParams({ mode: "register" });
  if (nextValue) params.set("next", safeDestination(nextValue));
  permanentRedirect(`/login?${params.toString()}`);
  return null;
}

export default function Page(props: PageProps<"/registro">) {
  return <Suspense fallback={<main className="workspace" role="status">Abriendo registro…</main>}><RegistrationRedirect {...props} /></Suspense>;
}
