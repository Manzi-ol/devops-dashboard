import test from "node:test";
import assert from "node:assert/strict";
import { PIPELINE, SEED_INCIDENTS, SEED_SERVICES, addService, healthOf, nextStage, openIncidents, recordCheck, summary, uptime, worstFirst } from "../lib/logic.mjs";

test("health uses the most recent checks", () => {
  assert.equal(healthOf({ checks: [false, false, false] }), "down");
  assert.equal(healthOf({ checks: [true, false, true] }), "degraded");
  assert.equal(healthOf({ checks: [true, true, true] }), "healthy");
  assert.equal(healthOf({ checks: [] }), "unknown");
});

test("uptime is a percentage", () => {
  assert.equal(uptime({ checks: [true, true, true, false] }), 75);
  assert.equal(uptime({ checks: [] }), 0);
});

test("worst services sort first", () => {
  const order = worstFirst(SEED_SERVICES).map((service) => service.name);
  assert.equal(order[0], "payments-worker");
});

test("open incidents are filtered and sorted", () => {
  const queue = openIncidents(SEED_INCIDENTS);
  assert.equal(queue.length, 2);
  assert.equal(queue[0].severity, "high");
});

test("pipeline advances and stops at production", () => {
  assert.equal(nextStage("build"), "test");
  assert.equal(nextStage("production"), "production");
  assert.equal(PIPELINE.length, 4);
});

test("addService ignores blank names", () => {
  assert.equal(addService(SEED_SERVICES, { name: "  " }).length, SEED_SERVICES.length);
});

test("addService appends with a starting check", () => {
  const next = addService(SEED_SERVICES, { name: "search-indexer", env: "staging" });
  assert.equal(next.length, SEED_SERVICES.length + 1);
  assert.deepEqual(next[next.length - 1].checks, [true]);
});

test("recordCheck caps history at twenty", () => {
  const service = { id: 1, checks: new Array(25).fill(true) };
  const next = recordCheck([service], 1, false);
  assert.equal(next[0].checks.length, 20);
  assert.equal(next[0].checks[19], false);
});

test("summary counts health states", () => {
  const stats = summary(SEED_SERVICES, SEED_INCIDENTS);
  assert.equal(stats.total, 4);
  assert.equal(stats.open, 2);
  assert.equal(stats.degraded, 1);
  assert.equal(stats.down, 0);
});
