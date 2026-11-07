import { permanentRedirect } from "next/navigation";
import { safeDestination } from "@/lib/errors";

export default async function Page({ searchParams }: PageProps<"/registro">) {
  const query = await searchParams;
  const nextValue = Array.isArray(query.next) ? query.next[0] : query.next;
  const params = new URLSearchParams({ mode: "register" });
  if (nextValue) params.set("next", safeDestination(nextValue));
  permanentRedirect(`/login?${params.toString()}`);
}
