import { WarDataProviderAdapter } from "@/lib/server/providers/types";

export const libraryOfCongressAdapter: WarDataProviderAdapter = {
  id: "loc",
  name: "Library of Congress",
  sourceType: "official-archive",
  status: "planned",
  notes: "TODO: implement offline import from reviewed Library of Congress exports. Do not call LoC live in the PoC runtime.",
};
