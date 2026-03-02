import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useAnalysis() {
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.analysis.analyze.path, {
        method: api.analysis.analyze.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Analysis failed to complete");
      return api.analysis.analyze.responses[200].parse(await res.json());
    },
  });
}
