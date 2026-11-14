import { BCRA_ENDPOINT, parseAnnualInflation } from '@/lib/economic/indicators';
export async function GET() {
  try {
    const response = await fetch(BCRA_ENDPOINT, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error('Proveedor no disponible');
    return Response.json(parseAnnualInflation(await response.json()), { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return Response.json({ error: 'IPC interanual no disponible. Conservá tu valor manual.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
