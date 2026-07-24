"use client";

import type { ReactNode } from "react";
import type { LabControl, LabControlValues } from "@/labs/types";

type ControlValue = number | boolean | string;

/**
 * Renders a lab's declarative controls. Fully controlled: values come in as
 * props, changes go out through `onChange`. The lab itself declares controls as
 * data and never touches this UI.
 */
export function LabControls({
  controls,
  values,
  onChange,
}: {
  controls: LabControl[];
  values: LabControlValues;
  onChange: (id: string, value: ControlValue) => void;
}) {
  return (
    <div className="flex flex-wrap items-end gap-5">
      {controls.map((control) => (
        <Control
          key={control.id}
          control={control}
          value={values[control.id]}
          onChange={(value) => onChange(control.id, value)}
        />
      ))}
    </div>
  );
}

function Control({
  control,
  value,
  onChange,
}: {
  control: LabControl;
  value: ControlValue;
  onChange: (value: ControlValue) => void;
}) {
  if (control.type === "number") {
    const num = typeof value === "number" ? value : Number(control.defaultValue);
    const step = control.step ?? 1;
    const min = control.min ?? -Infinity;
    const max = control.max ?? Infinity;
    const setClamped = (v: number) => onChange(Math.min(max, Math.max(min, v)));
    return (
      <div className="flex flex-col gap-1.5">
        <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
          {control.label}
        </span>
        <div className="inline-flex items-center gap-1 self-start rounded-lg border border-border bg-surface p-1">
          <StepButton
            onClick={() => setClamped(num - step)}
            disabled={num <= min}
            label={`Decrease ${control.label}`}
          >
            −
          </StepButton>
          <span className="min-w-[5ch] text-center font-mono text-sm tabular-nums text-accent">
            {num.toLocaleString()}
          </span>
          <StepButton
            onClick={() => setClamped(num + step)}
            disabled={num >= max}
            label={`Increase ${control.label}`}
          >
            +
          </StepButton>
        </div>
      </div>
    );
  }

  if (control.type === "toggle") {
    return (
      <label className="flex items-center gap-2 text-sm text-muted">
        <input
          type="checkbox"
          checked={Boolean(value)}
          onChange={(e) => onChange(e.target.checked)}
          className="h-4 w-4 accent-accent"
        />
        {control.label}
      </label>
    );
  }

  return (
    <label className="flex flex-col gap-1 text-sm text-muted">
      {control.label}
      <select
        value={String(value)}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-md border border-border bg-surface px-2 py-1.5 text-foreground"
      >
        {control.options?.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function StepButton({
  onClick,
  disabled,
  label,
  children,
}: {
  onClick: () => void;
  disabled: boolean;
  label: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="grid h-7 w-7 place-items-center rounded-md font-mono text-base text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-40"
    >
      {children}
    </button>
  );
}
