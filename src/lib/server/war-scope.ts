export type WarScope = {
  warId: string;
  countryCodes: string[];
  aliases: string[];
};

export const vietnamIndochinaScope: WarScope = {
  warId: "vietnam-war",
  countryCodes: ["VNM", "LAO", "KHM"],
  aliases: ["Vietnam War", "Second Indochina War", "Indochina conflict"],
};

export function getWarScope(warId: string): WarScope | null {
  if (warId === "vietnam-war") return vietnamIndochinaScope;
  return null;
}
