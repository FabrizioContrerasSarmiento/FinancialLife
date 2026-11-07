"use client";
export default function ErrorPage({reset}: {reset: () => void}) { return <main className="workspace"><h1 className="text-2xl font-bold">No se pudo mostrar este escenario.</h1><p className="my-4">Revisá los parámetros y la disponibilidad de datos. No se generaron resultados sustitutos.</p><button className="action" onClick={reset}>Reintentar</button></main>; }
