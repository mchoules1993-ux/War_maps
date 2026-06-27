import { SourceType } from "@/lib/types";

export type PlannedProviderId =
  | "nara"
  | "nara-vietnam-electronic-records"
  | "dcas-vietnam-conflict-extract"
  | "vietnamese-government"
  | "vietnamese-archives-museums"
  | "texas-tech-vietnam-center"
  | "loc-pow-mia"
  | "academic-books-datasets"
  | "ucdp"
  | "correlates-of-war"
  | "acled"
  | "wikidata"
  | "local-csv-geojson"
  | "worldbank"
  | "loc";

export type WarDataProviderAdapter = {
  id: PlannedProviderId;
  name: string;
  sourceType: SourceType;
  status: "planned";
  notes: string;
};
