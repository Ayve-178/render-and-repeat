"use client";

import { createContext, memo, useContext, useState } from "react";
import { Tracked } from "@/instrumentation/RenderTracker";
import { Button } from "@/components/ui/Button";
import type { LabVariantProps } from "@/labs/types";
import { StatCard } from "./StatCard";

// One context holding two unrelated values. Any change replaces the value
// object, so every consumer re-renders — even ones that only read `name`.
type AppState = { count: number; name: string };
const AppContext = createContext<AppState>({ count: 0, name: "Ada" });

// Memoized so a parent re-render can't re-render them — the ONLY trigger left is
// a context change, which is exactly what we want to observe.
const CountDisplay = memo(function CountDisplay() {
  const { count } = useContext(AppContext);
  return (
    <Tracked label="CountDisplay">
      <StatCard label="Count consumer" value={count} />
    </Tracked>
  );
});

const NameDisplay = memo(function NameDisplay() {
  const { name } = useContext(AppContext);
  return (
    <Tracked label="NameDisplay">
      <StatCard label="Name consumer" value={name} />
    </Tracked>
  );
});

export default function Unoptimized(_props: LabVariantProps) {
  const [count, setCount] = useState(0);
  const [name, setName] = useState("Ada");

  return (
    <AppContext.Provider value={{ count, name }}>
      <div className="flex flex-col gap-4">
        <div className="flex gap-2">
          <Button size="sm" onClick={() => setCount((c) => c + 1)}>
            Increment count
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setName((n) => (n === "Ada" ? "Grace" : "Ada"))}
          >
            Toggle name
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <CountDisplay />
          <NameDisplay />
        </div>
      </div>
    </AppContext.Provider>
  );
}
