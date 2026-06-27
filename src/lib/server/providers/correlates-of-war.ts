import { WarDataProviderAdapter } from "@/lib/server/providers/types";

export const correlatesOfWarAdapter: WarDataProviderAdapter = {
  id: "correlates-of-war",
  name: "Correlates of War",
  sourceType: "academic-dataset",
  status: "planned",
  notes: "TODO: implement offline import from vetted Correlates of War files for interstate war and battle-death baselines.",
};
