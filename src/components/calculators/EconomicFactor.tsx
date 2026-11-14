'use client';
import { useState } from 'react';
import type { Indicator } from '@/lib/economic/indicators';
export function EconomicFactor({ onApply, min = 0, max = 100 }: { onApply: (value: number) => void; min?: number; max?: number }) {
  const [data, setData] = useState<Indicator | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  async function refresh() {
    setLoading(true); setData(null); setError('');
    try {
      const response = await fetch('/api/indicadores', { cache: 'no-store' });
      if (!response.ok) throw new Error();
      setData(await response.json());
    } catch { setError('Dato no disponible · conservá el valor manual.'); }
    finally { setLoading(false); }
  }
  return <div className="border-l-2 border-electric-blue pl-3 text-xs space-y-2">
    <button type="button" disabled={loading} onClick={refresh} className="text-electric-blue font-semibold">{loading ? 'Consultando…' : 'Consultar IPC de Argentina'}</button>
    <div role="status">{error}{data && <><p>{data.label}: {data.value} {data.unit}</p><p>{data.kind} · {data.date}</p><a href={data.sourceUrl} target="_blank" rel="noreferrer" className="underline">{data.source}</a><p>Aplicación como supuesto de inflación futura.</p><button type="button" disabled={data.value < min || data.value > max} className="block font-semibold text-electric-blue disabled:opacity-50" onClick={() => { if (Date.now() - Date.parse(data.date) <= 75 * 86400000) onApply(data.value); else { setData(null); setError('Dato vencido. Volvé a consultar.'); } }}>Usar valor actualizado</button>{(data.value < min || data.value > max) && <p>Fuera del rango admitido por esta herramienta.</p>}</>}</div>
  </div>;
}
