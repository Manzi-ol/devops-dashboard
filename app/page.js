"use client";

import { useEffect, useState } from "react";
import { PIPELINE, SEED_INCIDENTS, SEED_SERVICES, addService, healthOf, nextStage, openIncidents, recordCheck, summary, uptime, worstFirst } from "@/lib/logic";

export default function Page() {
  const [services, setServices] = useState(SEED_SERVICES);
  const [incidents, setIncidents] = useState(SEED_INCIDENTS);
  const [stage, setStage] = useState("build");
  const [form, setForm] = useState({ name: "", env: "staging" });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const savedServices = localStorage.getItem("devops-services");
    const savedIncidents = localStorage.getItem("devops-incidents");
    if (savedServices) setServices(JSON.parse(savedServices));
    if (savedIncidents) setIncidents(JSON.parse(savedIncidents));
    setReady(true);
  }, []);

  useEffect(() => { if (ready) localStorage.setItem("devops-services", JSON.stringify(services)); }, [services, ready]);
  useEffect(() => { if (ready) localStorage.setItem("devops-incidents", JSON.stringify(incidents)); }, [incidents, ready]);

  const stats = summary(services, incidents);
  const queue = openIncidents(incidents);

  function submit(event) {
    event.preventDefault();
    setServices(addService(services, form));
    setForm({ name: "", env: "staging" });
  }

  function resolve(id) {
    setIncidents(incidents.map((incident) => incident.id === id ? { ...incident, status: "resolved" } : incident));
  }

  return (
    <div>
      <header className="top"><span className="brand">Ops Board</span><nav><a href="#services">Services</a><a href="#incidents">Incidents</a><a href="#pipeline">Pipeline</a></nav></header>
      <main className="wrap">
        <h1>Production at a glance</h1>
        <p className="muted">Health is derived from the last three checks. Nothing here calls a real network.</p>
        <div className="grid">
          <div className="card stat"><span className="muted">Services</span><div className="n">{stats.total}</div></div>
          <div className="card stat"><span className="muted">Healthy</span><div className="n green">{stats.healthy}</div></div>
          <div className="card stat"><span className="muted">Degraded / down</span><div className="n" style={{ color: "#fbbf24" }}>{stats.degraded} / {stats.down}</div></div>
          <div className="card stat"><span className="muted">Open incidents</span><div className="n red">{stats.open}</div></div>
        </div>

        <div className="toolbar" id="services"><h2 style={{ margin: 0 }}>Services</h2></div>
        <div className="grid">
          {worstFirst(services).map((service) => {
            const health = healthOf(service);
            const badge = health === "healthy" ? "ok" : health === "down" ? "bad" : "warn";
            return (
              <div className="card" key={service.id}>
                <div className="toolbar"><h3>{service.name}</h3><span className={"badge " + badge}>{health}</span></div>
                <p className="muted">{service.env} - uptime {uptime(service)}%</p>
                <div className={"bar " + (health === "healthy" ? "green" : health === "down" ? "red" : "")}><span style={{ width: uptime(service) + "%" }} /></div>
                <div className="row" style={{ marginTop: 10 }}>
                  <button className="btn soft" onClick={() => setServices(recordCheck(services, service.id, true))}>Pass check</button>
                  <button className="btn soft" onClick={() => setServices(recordCheck(services, service.id, false))}>Fail check</button>
                </div>
              </div>
            );
          })}
        </div>

        <form className="card" onSubmit={submit}>
          <h2>Register a service</h2>
          <div className="row">
            <div><label>Name</label><input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="search-indexer" required /></div>
            <div><label>Environment</label><select value={form.env} onChange={(event) => setForm({ ...form, env: event.target.value })}><option value="production">production</option><option value="staging">staging</option><option value="dev">dev</option></select></div>
            <div><button type="submit">Add service</button></div>
          </div>
        </form>

        <h2 style={{ marginTop: 26 }} id="incidents">Incident queue ({queue.length})</h2>
        {!queue.length ? <div className="card muted">No open incidents.</div> : queue.map((incident) => (
          <div className="card" key={incident.id}>
            <div className="toolbar"><h3>{incident.title}</h3><span className={"badge " + (incident.severity === "high" || incident.severity === "critical" ? "bad" : "warn")}>{incident.severity}</span></div>
            <p className="muted">{incident.service}</p>
            <button className="btn" onClick={() => resolve(incident.id)}>Resolve</button>
          </div>
        ))}

        <h2 style={{ marginTop: 26 }} id="pipeline">Deploy pipeline</h2>
        <div className="card">
          <div className="chips">{PIPELINE.map((name) => <span key={name} className={"chip " + (PIPELINE.indexOf(name) <= PIPELINE.indexOf(stage) ? "active" : "")}>{name}</span>)}</div>
          <div className="bar green" style={{ marginTop: 12 }}><span style={{ width: ((PIPELINE.indexOf(stage) + 1) / PIPELINE.length) * 100 + "%" }} /></div>
          <div className="row" style={{ marginTop: 12 }}>
            <button onClick={() => setStage(nextStage(stage))} disabled={stage === "production"}>{stage === "production" ? "Deployed" : "Promote to " + nextStage(stage)}</button>
            <button className="btn soft" onClick={() => setStage("build")}>Reset pipeline</button>
          </div>
        </div>
      </main>
      <footer>Project #99 - Built by Manzi</footer>
    </div>
  );
}
