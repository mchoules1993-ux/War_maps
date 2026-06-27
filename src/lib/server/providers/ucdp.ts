import { WarDataProviderAdapter } from "@/lib/server/providers/types";

export const ucdpAdapter: WarDataProviderAdapter = {
  id: "ucdp",
  name: "UCDP",
  sourceType: "academic-dataset",
  status: "planned",
  notes: "TODO: implement offline import from vetted UCDP exports for conflict events and fatality ranges.",
};
