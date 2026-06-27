import { WarDataProviderAdapter } from "@/lib/server/providers/types";

export const localCsvGeoJsonAdapter: WarDataProviderAdapter = {
  id: "local-csv-geojson",
  name: "Local CSV/GeoJSON Import",
  sourceType: "curated-sample",
  status: "planned",
  notes: "TODO: implement local file import for reviewed CSV and GeoJSON datasets with citation sidecars.",
};
