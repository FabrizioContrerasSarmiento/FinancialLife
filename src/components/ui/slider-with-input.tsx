"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";

export interface SliderMark {
  value: number;
  label: string;
}

export interface SliderWithInputProps {
  value: number;
  onChange: (val: number) => void;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  unitPosition?: "prefix" | "suffix";
  id?: string;
  className?: string;
  sliderColorClass?: string;
  inputWidthClass?: string;
  ariaLabel?: string;
  marks?: SliderMark[];
}

export function SliderWithInput({
  value,
  onChange,
  min,
  max,
  step = 1,
  unit,
  unitPosition = "suffix",
  id,
  className,
  sliderColorClass = "accent-electric-blue",
  inputWidthClass = "w-24",
  ariaLabel,
  marks,
}: SliderWithInputProps) {
  // Local string buffer allows free typing, selecting all, clearing with backspace
  const [text, setText] = useState<string>(String(value));
  const [prevValue, setPrevValue] = useState<number>(value);

  // Sync with controlled value when it changes externally without effect cascading renders
  if (prevValue !== value) {
    setPrevValue(value);
    setText(String(value));
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setText(raw);

    // If user typed a complete valid number in range, update slider and parent in real time
    const parsed = parseFloat(raw);
    if (!isNaN(parsed) && parsed >= min && parsed <= max) {
      onChange(parsed);
    }
  };

  const handleInputBlur = () => {
    const parsed = parseFloat(text);
    if (isNaN(parsed) || parsed < min) {
      setText(String(min));
      onChange(min);
    } else if (parsed > max) {
      setText(String(max));
      onChange(max);
    } else {
      setText(String(parsed));
      onChange(parsed);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      (e.target as HTMLInputElement).blur();
    }
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const num = parseFloat(e.target.value);
    setText(String(num));
    onChange(num);
  };

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center gap-3">
        <input
          type="range"
          id={id ? `${id}-slider` : undefined}
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={handleSliderChange}
          aria-label={ariaLabel || "Deslizador"}
          className={cn("min-w-0 flex-1 cursor-pointer", sliderColorClass)}
        />
        <div
          className={cn("flex items-center gap-1 shrink-0", inputWidthClass)}
        >
          {unit && unitPosition === "prefix" && (
            <span className="font-mono text-xs text-text-muted shrink-0">
              {unit}
            </span>
          )}
          <input
            type="text"
            inputMode="numeric"
            id={id ? `${id}-input` : undefined}
            value={text}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            onKeyDown={handleKeyDown}
            aria-label={ariaLabel || "Valor numérico"}
            className="w-full bg-white text-dark font-mono text-xs sm:text-sm px-2 py-1.5 rounded-xs border border-line-subtle focus:outline-none focus:border-electric-blue text-center font-bold"
          />
          {unit && unitPosition === "suffix" && (
            <span className="font-mono text-xs text-text-muted shrink-0">
              {unit}
            </span>
          )}
        </div>
      </div>

      {marks && marks.length > 0 && (
        <div className="flex justify-between font-mono text-[10px] text-text-muted select-none">
          {marks.map((m) => (
            <span key={m.value}>{m.label}</span>
          ))}
        </div>
      )}
    </div>
  );
}
