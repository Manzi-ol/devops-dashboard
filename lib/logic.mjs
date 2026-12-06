export const PIPELINE = ["build", "test", "staging", "production"];

export const SEED_SERVICES = [
  { id: 1, name: "api-gateway", env: "production", checks: [true, true, true, true, false, true, true, true] },
  { id: 2, name: "web-frontend", env: "production", checks: [true, true, true, true, true, true, true, true] },
  { id: 3, name: "payments-worker", env: "production", checks: [true, false, false, true, true, false, true, true] },
  { id: 4, name: "notifications", env: "staging", checks: [true, true, false, true, true, true, true, true] }
];

export const SEED_INCIDENTS = [
  { id: 1, service: "payments-worker", title: "Retry queue backing up", severity: "high", status: "open" },
  { id: 2, service: "notifications", title: "Staging SMS provider timeout", severity: "low", status: "open" },
  { id: 3, service: "api-gateway", title: "Elevated 5xx for 4 minutes", severity: "medium", status: "resolved" }
];

export function healthOf(service) {
  const checks = service.checks || [];
  if (!checks.length) return "unknown";
  const recent = checks.slice(-3);
  const failed = recent.filter((ok) => !ok).length;
  if (failed >= 2) return "down";
  if (failed === 1 || checks[checks.length - 1] === false) return "degraded";
  return "healthy";
}

export function uptime(service) {
  const checks = service.checks || [];
  if (!checks.length) return 0;
  return Math.round((checks.filter(Boolean).length / checks.length) * 1000) / 10;
}

export function worstFirst(services) {
  const rank = { down: 0, degraded: 1, unknown: 2, healthy: 3 };
  return [...services].sort((a, b) => rank[healthOf(a)] - rank[healthOf(b)]);
}

export function openIncidents(incidents) {
  const rank = { critical: 0, high: 1, medium: 2, low: 3 };
  return incidents.filter((incident) => incident.status === "open")
    .sort((a, b) => rank[a.severity] - rank[b.severity]);
}

export function nextStage(stage) {
  const index = PIPELINE.indexOf(stage);
  if (index < 0 || index === PIPELINE.length - 1) return stage;
  return PIPELINE[index + 1];
}

export function addService(services, form) {
  const name = String(form.name || "").trim();
  if (!name) return services;
  const id = services.reduce((max, service) => Math.max(max, service.id), 0) + 1;
  return [...services, { id, name, env: form.env || "staging", checks: [true] }];
}

export function recordCheck(services, id, ok) {
  return services.map((service) => service.id === id ? { ...service, checks: [...service.checks, Boolean(ok)].slice(-20) } : service);
}

export function summary(services, incidents) {
  return {
    total: services.length,
    healthy: services.filter((service) => healthOf(service) === "healthy").length,
    degraded: services.filter((service) => healthOf(service) === "degraded").length,
    down: services.filter((service) => healthOf(service) === "down").length,
    open: openIncidents(incidents).length
  };
}
