import { WarDataProviderAdapter } from "@/lib/server/providers/types";

export const acledAdapter: WarDataProviderAdapter = {
  id: "acled",
  name: "ACLED",
  sourceType: "academic-dataset",
  status: "planned",
  notes: "TODO: implement offline import from licensed/vetted ACLED exports where use terms permit. No live ACLED calls in PoC runtime.",
};
