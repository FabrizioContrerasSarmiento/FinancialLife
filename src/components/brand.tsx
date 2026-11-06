export function Brand() {
  return (
    <span className="inline-flex items-center gap-4">
      <span className="relative flex size-11 items-center justify-center rounded-xs bg-[#0d1232] text-xl font-bold text-white">
        FL<span className="absolute bottom-0 right-0 h-1 w-4 bg-orange-500" />
      </span>
      <span>
        <span className="flex items-center gap-2 text-xl font-bold leading-tight tracking-tight">FINLIFE <span className="size-2 rounded-full bg-blue-700" /></span>
        <span className="mt-1 block font-mono text-[10px] tracking-[0.14em]">FINANZAS CON PROPÓSITO · UMAI</span>
      </span>
    </span>
  );
}
