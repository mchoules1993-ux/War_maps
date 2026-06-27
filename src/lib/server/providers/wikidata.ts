import { WarDataProviderAdapter } from "@/lib/server/providers/types";

export const wikidataAdapter: WarDataProviderAdapter = {
  id: "wikidata",
  name: "Wikidata",
  sourceType: "encyclopedia",
  status: "planned",
  notes: "TODO: implement offline import from reviewed Wikidata exports. Do not call Wikidata live in the PoC runtime.",
};
