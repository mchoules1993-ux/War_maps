const baseUrl = process.env.WAR_MAPS_BASE_URL ?? "http://127.0.0.1:3000";
const warId = process.env.WAR_MAPS_CHECK_WAR_ID ?? "vietnam-war";

let payload;
try {
  const response = await fetch(`${baseUrl}/api/war-data?warId=${encodeURIComponent(warId)}`);
  payload = await response.json();
  if (!response.ok) throw new Error(payload?.error ?? `HTTP ${response.status}`);
} catch (error) {
  console.error("Runtime quality check failed to fetch internal API:", error);
  process.exit(1);
}

const events = payload.historicalEvents ?? [];
const battles = payload.battles ?? [];

const shortEvents = events.filter((e) => (e.overviewWordCount ?? 0) < 120);
const missingCasualtyStatus = battles.filter((b) => !b.casualtyStatus);
const badCasualtyStatus = battles.filter((b) => !["known", "partial", "unknown"].includes(b.casualtyStatus));
const missingCasualtyEstimate = [
  ...battles.filter((b) => !b.casualtyEstimate),
  ...events.filter((e) => !e.casualtyEstimate),
];

if (shortEvents.length || missingCasualtyStatus.length || badCasualtyStatus.length || missingCasualtyEstimate.length) {
  console.error("Runtime data quality check failed.");
  if (shortEvents.length) console.error(`- events below 120 words: ${shortEvents.length}`);
  if (missingCasualtyStatus.length) console.error(`- battles missing casualtyStatus: ${missingCasualtyStatus.length}`);
  if (badCasualtyStatus.length) console.error(`- battles with invalid casualtyStatus: ${badCasualtyStatus.length}`);
  if (missingCasualtyEstimate.length) console.error(`- records missing casualtyEstimate: ${missingCasualtyEstimate.length}`);
  process.exit(1);
}

console.log("Runtime data quality check passed.");
