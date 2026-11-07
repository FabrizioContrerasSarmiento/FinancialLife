"use client";
import { NumberInput, type NumberInputProps } from "./NumberInput";
export type PercentageInputProps = Omit<NumberInputProps, "prefix" | "suffix">;
export function PercentageInput(props: PercentageInputProps) { return <NumberInput min={0} max={100} step={0.5} {...props} suffix="%" />; }
