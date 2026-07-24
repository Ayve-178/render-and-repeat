"use client";

import { createContext, memo, useContext, useState } from "react";
import { Tracked } from "@/instrumentation/RenderTracker";
import { Button } from "@/components/ui/Button";
import type { LabVariantProps } from "@/labs/types";
import { StatCard } from "./StatCard";

// Split into one context per value. Now a consumer only re-renders when the
// context it actually reads changes.
const CountContext = createContext(0);
const NameContext = createContext("Ada");

const CountDisplay = memo(function CountDisplay() {
  const count = useContext(CountContext);
  return (
    <Tracked label="CountDisplay">
      <StatCard label="Count consumer" value={count} />
    </Tracked>
  );
});

const NameDisplay = memo(function NameDisplay() {
  const name = useContext(NameContext);
  return (
    <Tracked label="NameDisplay">
      <StatCard label="Name consumer" value={name} />
    </Tracked>
  );
});

export default function Optimized(_props: LabVariantProps) {
  const [count, setCount] = useState(0);
  const [name, setName] = useState("Ada");

  return (
    <CountContext.Provider value={count}>
      <NameContext.Provider value={name}>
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
      </NameContext.Provider>
    </CountContext.Provider>
  );
}
