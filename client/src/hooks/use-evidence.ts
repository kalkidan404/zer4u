import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type EvidenceListResponse } from "@shared/routes";
import { type InsertEvidenceFile } from "@shared/schema";

export function useEvidence() {
  return useQuery({
    queryKey: [api.evidence.list.path],
    queryFn: async () => {
      const res = await fetch(api.evidence.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch evidence");
      return api.evidence.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateEvidence() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertEvidenceFile) => {
      const validated = api.evidence.create.input.parse(data);
      const res = await fetch(api.evidence.create.path, {
        method: api.evidence.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to upload evidence");
      return api.evidence.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.evidence.list.path] }),
  });
}
