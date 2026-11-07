"use client";

import React, {
  useState,
  useRef,
  useEffect,
  useId,
  useCallback,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

export interface ConceptReference {
  value: string;
  period: string;
  region: string;
  source: string;
}

export interface ConceptHelpProps {
  term?: string;
  description: string;
  reference?: ConceptReference;
  className?: string;
  iconClassName?: string;
}

interface Coords {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  arrowLeft: number;
  isAbove: boolean;
}

export function ConceptHelp({
  term,
  description,
  reference,
  className,
  iconClassName,
}: ConceptHelpProps) {
  const [isOpen, setIsOpen] = useState(false);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [coords, setCoords] = useState<Coords | null>(null);

  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const helpId = useId();

  const updatePosition = useCallback(() => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();

    // If button is off-screen, close popover
    if (rect.bottom < 0 || rect.top > window.innerHeight) {
      setIsOpen(false);
      return;
    }

    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;
    const padding = 12;
    const gap = 8;
    const popoverWidth = Math.min(320, screenWidth - padding * 2);

    // Horizontal alignment: center on button, clamped to viewport margins
    const buttonCenter = rect.left + rect.width / 2;
    let left = buttonCenter - popoverWidth / 2;
    left = Math.max(
      padding,
      Math.min(screenWidth - popoverWidth - padding, left),
    );
    const arrowLeft = Math.max(
      16,
      Math.min(popoverWidth - 16, buttonCenter - left),
    );

    // Vertical placement: prefer above if there's enough space, otherwise below
    const spaceAbove = rect.top;
    const spaceBelow = screenHeight - rect.bottom;
    const isAbove = spaceAbove >= 200 || spaceAbove >= spaceBelow;

    if (isAbove) {
      setCoords({
        bottom: screenHeight - rect.top + gap,
        left,
        width: popoverWidth,
        arrowLeft,
        isAbove: true,
      });
    } else {
      setCoords({
        top: rect.bottom + gap,
        left,
        width: popoverWidth,
        arrowLeft,
        isAbove: false,
      });
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    updatePosition();

    function handleScrollOrResize() {
      updatePosition();
    }

    function handleClickOutside(event: MouseEvent | TouchEvent) {
      const target = event.target as Node;
      if (
        buttonRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    }

    window.addEventListener("scroll", handleScrollOrResize, {
      capture: true,
      passive: true,
    });
    window.addEventListener("resize", handleScrollOrResize, { passive: true });
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("scroll", handleScrollOrResize, {
        capture: true,
      });
      window.removeEventListener("resize", handleScrollOrResize);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, updatePosition]);

  return (
    <>
      <span className={cn("inline-flex items-center align-middle", className)}>
        <button
          ref={buttonRef}
          type="button"
          aria-label={term ? `Ayuda sobre ${term}` : "Más información"}
          aria-describedby={isOpen ? helpId : undefined}
          aria-expanded={isOpen}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsOpen((prev) => !prev);
          }}
          className={cn(
            "inline-flex items-center justify-center p-0.5 rounded-full text-text-muted hover:text-electric-blue hover:bg-soft-blue/50 transition-colors focus:outline-none focus:ring-1 focus:ring-electric-blue cursor-pointer",
            iconClassName,
          )}
        >
          <Info className="w-3.5 h-3.5" />
        </button>
      </span>

      {mounted &&
        isOpen &&
        coords &&
        createPortal(
          <div
            ref={popoverRef}
            id={helpId}
            role="dialog"
            aria-label={term || "Explicación contextual"}
            style={{
              position: "fixed",
              left: `${coords.left}px`,
              ...(coords.top !== undefined ? { top: `${coords.top}px` } : {}),
              ...(coords.bottom !== undefined
                ? { bottom: `${coords.bottom}px` }
                : {}),
              width: `${coords.width}px`,
              maxWidth: "calc(100vw - 24px)",
              zIndex: 99999,
            }}
            onClick={(e) => e.stopPropagation()}
            className="p-3 bg-white text-dark border border-line-strong rounded-xs shadow-technical text-xs animate-in fade-in zoom-in-95 duration-100 font-sans"
          >
            {/* Popover Arrow pointer */}
            <div
              style={{ left: `${coords.arrowLeft}px` }}
              className={cn(
                "absolute w-2.5 h-2.5 bg-white border-line-strong transform -translate-x-1/2 rotate-45 pointer-events-none",
                coords.isAbove
                  ? "bottom-[-6px] border-b border-r"
                  : "top-[-6px] border-t border-l",
              )}
            />

            <div className="relative flex items-start justify-between gap-2 pb-1.5 border-b border-line-subtle mb-1.5">
              <span className="font-mono font-bold text-[11px] uppercase tracking-wider text-dark">
                {term || "Contexto"}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsOpen(false);
                }}
                className="text-text-muted hover:text-dark p-0.5 rounded-xs transition-colors cursor-pointer"
                aria-label="Cerrar ayuda"
              >
                <X className="w-3 h-3" />
              </button>
            </div>

            <p className="relative text-xs text-text-secondary leading-relaxed">
              {description}
            </p>

            {reference && (
              <div className="relative mt-2.5 pt-2 border-t border-line-subtle text-[11px] text-text-muted space-y-0.5 bg-surface-subtle/50 p-2 rounded-xs">
                <span className="font-mono font-bold text-dark block">
                  Referencia: {reference.value}
                </span>
                <span className="text-text-secondary block">
                  {reference.region} · {reference.period}
                </span>
                <span className="text-[10px] text-text-muted block">
                  Fuente: {reference.source}
                </span>
                <span className="text-[9px] text-text-muted italic block pt-0.5">
                  Dato de referencia informativa. Podés modificar el valor
                  libremente.
                </span>
              </div>
            )}
          </div>,
          document.body,
        )}
    </>
  );
}
