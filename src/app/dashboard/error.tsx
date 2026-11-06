"use client";
export default function ErrorPage({ reset }: { reset: () => void }) { return <main className="workspace"><h1 className="text-2xl font-bold">No pudimos cargar tu espacio.</h1><button className="action mt-4" onClick={reset}>Reintentar</button></main>; }
