import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type TrustedContactResponse } from "@shared/routes";
import { type InsertTrustedContact } from "@shared/schema";

export function useTrustedContact() {
  return useQuery({
    queryKey: [api.trustedContact.get.path],
    queryFn: async () => {
      const res = await fetch(api.trustedContact.get.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch trusted contact");
      return api.trustedContact.get.responses[200].parse(await res.json());
    },
  });
}

export function useUpdateTrustedContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertTrustedContact) => {
      const validated = api.trustedContact.update.input.parse(data);
      const res = await fetch(api.trustedContact.update.path, {
        method: api.trustedContact.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update trusted contact");
      return api.trustedContact.update.responses[200].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.trustedContact.get.path] }),
  });
}

export function useTriggerContact() {
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.trustedContact.trigger.path, {
        method: api.trustedContact.trigger.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to trigger contact process");
      return api.trustedContact.trigger.responses[200].parse(await res.json());
    },
  });
}
