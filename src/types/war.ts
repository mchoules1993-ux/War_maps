export type LayerType =
  | "battles"
  | "troopMovements"
  | "civilianCasualties"
  | "militaryCasualties"
  | "weaponsMunitions"
  | "financialCosts"
  | "politicalEvents";

export type DateRange = {
  start: string;
  end: string;
};

export type Faction = {
  id: string;
  name: string;
  color: string;
};

export type BaseEvent = {
  id: string;
  type: LayerType;
  title: string;
  date: string;
  description: string;
  details?: string[];
  source?: {
    label: string;
    url: string;
  };
};

export type PointEvent = BaseEvent & {
  geometryType: "point";
  coordinates: [number, number];
  value?: number;
};

export type LineEvent = BaseEvent & {
  geometryType: "line";
  coordinates: [number, number][];
};

export type AreaEvent = BaseEvent & {
  geometryType: "area";
  center: [number, number];
  radiusKm: number;
  value?: number;
};

export type WarEvent = PointEvent | LineEvent | AreaEvent;

export type WarSummaryPoint = {
  date: string;
  militaryCasualties?: number;
  civilianCasualties?: number;
  financialCostBillionUSD?: number;
};

export type War = {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  description: string;
  mapCenter: [number, number];
  mapZoom: number;
  factions: Faction[];
  events: WarEvent[];
  timelineSummary: WarSummaryPoint[];
};
