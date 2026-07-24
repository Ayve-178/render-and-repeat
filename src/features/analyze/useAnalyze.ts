"use client";

import { useMutation } from "@tanstack/react-query";
import type { AnalyzeResponse } from "./types";

export function useAnalyze() {
  return useMutation<AnalyzeResponse, Error, string>({
    mutationFn: async (code) => {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json()) as Partial<AnalyzeResponse> & {
        error?: string;
      };
      if (!res.ok || !data.result) {
        throw new Error(data.error ?? "Analysis failed.");
      }
      return {
        result: data.result,
        optimizedCodeHtml: data.optimizedCodeHtml ?? "",
      };
    },
  });
}
