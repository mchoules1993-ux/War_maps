import { WarDataProviderAdapter } from "@/lib/server/providers/types";

export const vietnamOfficialSourceAdapters: WarDataProviderAdapter[] = [
  {
    id: "nara",
    name: "U.S. National Archives / NARA",
    sourceType: "official-archive",
    status: "planned",
    notes: "TODO: Import curated NARA archival identifiers from researcher-managed CSV/JSON snapshots. No live API calls in the PoC.",
  },
  {
    id: "nara-vietnam-electronic-records",
    name: "NARA Vietnam War electronic records",
    sourceType: "official-archive",
    status: "planned",
    notes: "TODO: Normalize selected electronic records after manual source review and citation mapping.",
  },
  {
    id: "dcas-vietnam-conflict-extract",
    name: "Defense Casualty Analysis System Vietnam Conflict Extract",
    sourceType: "government-dataset",
    status: "planned",
    notes: "TODO: Ingest curated DCAS extracts for U.S. military casualty claims with date, location, and record identifiers.",
  },
  {
    id: "vietnamese-government",
    name: "Vietnamese government or ministry sources",
    sourceType: "government-dataset",
    status: "planned",
    notes: "TODO: Add approved Vietnamese official records with translated labels and methodology notes.",
  },
  {
    id: "vietnamese-archives-museums",
    name: "Vietnamese national archives or museum sources",
    sourceType: "museum-archive",
    status: "planned",
    notes: "TODO: Add curated archive and museum source records for Vietnamese perspectives and contested claims.",
  },
  {
    id: "texas-tech-vietnam-center",
    name: "Texas Tech Vietnam Center and Archive",
    sourceType: "museum-archive",
    status: "planned",
    notes: "TODO: Import researcher-approved archive metadata and document links from local source files.",
  },
  {
    id: "loc-pow-mia",
    name: "Library of Congress POW/MIA database",
    sourceType: "official-archive",
    status: "planned",
    notes: "TODO: Map POW/MIA source records only after curation; runtime UI receives normalized source refs.",
  },
  {
    id: "academic-books-datasets",
    name: "Academic books and datasets",
    sourceType: "academic-dataset",
    status: "planned",
    notes: "TODO: Support manually entered book citations, page ranges, and dataset row identifiers.",
  },
];
