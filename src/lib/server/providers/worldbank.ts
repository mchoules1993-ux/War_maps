import { WarDataProviderAdapter } from "@/lib/server/providers/types";

export const worldBankAdapter: WarDataProviderAdapter = {
  id: "worldbank",
  name: "World Bank Indicators",
  sourceType: "government-dataset",
  status: "planned",
  notes: "TODO: implement offline import from downloaded World Bank indicator files. Do not call World Bank live in the PoC runtime.",
};
