const baseUrl = process.env.WAR_MAPS_BASE_URL ?? "http://127.0.0.1:3000";
const warId = process.env.WAR_MAPS_CHECK_WAR_ID ?? "vietnam-war";

const response = await fetch(`${baseUrl}/api/war-data?warId=${encodeURIComponent(warId)}`);
const payload = await response.json().catch(() => ({}));
if (!response.ok) {
  console.error("Casualty check failed to fetch internal API:", payload);
  process.exit(1);
}

const failures = [];

function validateValue(path, value) {
  if (!value) {
    failures.push(`${path} missing value object`);
    return;
  }
  if (!["known", "range", "partial", "unknown"].includes(value.status)) failures.push(`${path} invalid status`);
  if (typeof value.min === "number" && typeof value.max === "number" && value.min > value.max) failures.push(`${path} min > max`);
  if (
    typeof value.best === "number" &&
    typeof value.min === "number" &&
    typeof value.max === "number" &&
    (value.best < value.min || value.best > value.max)
  ) {
    failures.push(`${path} best outside range`);
  }
}

function validateEstimate(path, estimate) {
  if (!estimate) {
    failures.push(`${path} missing casualtyEstimate`);
    return;
  }
  if (!estimate.sources?.length) failures.push(`${path} missing sources`);
  if (!estimate.notes) failures.push(`${path} missing notes`);
  if (!["known", "range", "partial", "unknown"].includes(estimate.status)) failures.push(`${path} invalid estimate status`);
  validateValue(`${path}.military`, estimate.military);
  validateValue(`${path}.civilian`, estimate.civilian);
  validateValue(`${path}.total`, estimate.total);
}

for (const battle of payload.battles ?? []) validateEstimate(`battle:${battle.id}`, battle.casualtyEstimate);
for (const event of payload.historicalEvents ?? []) validateEstimate(`event:${event.id}`, event.casualtyEstimate);
for (const movement of payload.troopMovements ?? []) validateEstimate(`movement:${movement.id}`, movement.casualtyEstimate);

if (failures.length) {
  console.error("Casualty check failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("Casualty check passed.");
