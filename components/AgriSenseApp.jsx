"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import { crops } from "../data/crops";

const initialHistory = [
  { time: "08:00", moisture: 46 },
  { time: "09:00", moisture: 43 },
  { time: "10:00", moisture: 40 },
  { time: "11:00", moisture: 37 },
  { time: "12:00", moisture: 33 },
  { time: "13:00", moisture: 29 },
  { time: "14:00", moisture: 27 }
];

export default function AgriSenseApp() {
  const [data, setData] = useState(null);
  const [history, setHistory] = useState(initialHistory);
  const [crop, setCrop] = useState("Tomato");
  const [page, setPage] = useState("Dashboard");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [recommendation, setRecommendation] = useState(null);

  async function loadData() {
    try {
      const res = await fetch("/api/farm", { cache: "no-store" });
      const json = await res.json();
      setData(json);
      setHistory(h => [...h.slice(-11), {
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        moisture: json.moisture
      }]);
      setLoading(false);
    } catch {
      setNotice("Unable to load simulated farm data.");
      setLoading(false);
    }
  }

  async function getRecommendation(nextData = data) {
    if (!nextData) return;
    const res = await fetch("/api/recommendation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...nextData, crop })
    });
    setRecommendation(await res.json());
  }

  useEffect(() => {
    loadData();
    const timer = setInterval(loadData, 8000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (data) getRecommendation(data);
  }, [crop, data?.moisture, data?.rainProbability, data?.tankLevel]);

  async function control(action) {
    const res = await fetch("/api/control", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action })
    });
    const result = await res.json();
    setNotice(result.message);
    if (action === "water") setData(d => ({ ...d, pump: true }));
    if (action === "stop") setData(d => ({ ...d, pump: false }));
    if (action === "toggle-auto") setData(d => ({ ...d, autoMode: !d.autoMode }));
    setTimeout(() => setNotice(""), 3500);
  }

  const cropInfo = crops[crop];
  const nutrientStatus = useMemo(() => {
    if (!data) return [];
    return [
      ["Nitrogen", data.nutrients.nitrogen, cropInfo.nMin],
      ["Phosphorus", data.nutrients.phosphorus, cropInfo.pMin],
      ["Potassium", data.nutrients.potassium, cropInfo.kMin]
    ];
  }, [data, cropInfo]);

  if (loading || !data) {
    return <div className="loading"><div className="loader"></div><p>Loading AgriSense farm intelligence…</p></div>;
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">A</div>
          <div><strong>AgriSense</strong><span>Smart Farm AI</span></div>
        </div>

        <nav>
          {["Dashboard", "Analytics", "Irrigation", "Soil & Nutrients"].map(item => (
            <button key={item} className={page === item ? "nav-item active" : "nav-item"} onClick={() => setPage(item)}>
              <span>{item === "Dashboard" ? "⌂" : item === "Analytics" ? "◫" : item === "Irrigation" ? "◉" : "✦"}</span>
              {item}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="system-status"><i></i><div><b>System online</b><span>Simulated sensor stream</span></div></div>
          <div className="mini-card">
            <span>Current field</span>
            <strong>Green Valley Farm</strong>
            <small>Bengaluru, Karnataka</small>
          </div>
        </div>
      </aside>

      <section className="main">
        <header className="topbar">
          <div>
            <div className="eyebrow">PRECISION AGRICULTURE PLATFORM</div>
            <h1>{page}</h1>
          </div>
          <div className="top-actions">
            <select value={crop} onChange={e => setCrop(e.target.value)} className="crop-select">
              {Object.keys(crops).map(c => <option key={c}>{c}</option>)}
            </select>
            <div className="avatar">FN</div>
          </div>
        </header>

        {notice && <div className="toast">✓ {notice}</div>}

        {page === "Dashboard" && (
          <>
            <section className="hero">
              <div>
                <div className="hero-label">GOOD EVENING, FARMER</div>
                <h2>Your farm at a glance.</h2>
                <p>AgriSense is continuously evaluating soil, weather and crop conditions to help reduce unnecessary irrigation.</p>
              </div>
              <div className="hero-chip"><span className="pulse"></span> Live simulation</div>
            </section>

            <div className="metrics-grid">
              <Metric icon="💧" label="Soil moisture" value={`${data.moisture}%`} status={data.moisture < cropInfo.moistureMin ? "Needs attention" : "Healthy"} danger={data.moisture < cropInfo.moistureMin}/>
              <Metric icon="🌡️" label="Temperature" value={`${data.temperature}°C`} status="Normal"/>
              <Metric icon="💦" label="Humidity" value={`${data.humidity}%`} status="Good"/>
              <Metric icon="🌧️" label="Rain probability" value={`${data.rainProbability}%`} status={data.rainProbability > 60 ? "High" : "Low"}/>
            </div>

            <div className="content-grid">
              <section className="panel chart-panel">
                <div className="panel-head"><div><span className="section-kicker">FIELD SENSOR</span><h3>Soil moisture trend</h3></div><span className="live-dot">● LIVE</span></div>
                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={history}>
                      <defs><linearGradient id="moistureFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6ccf8f" stopOpacity=".38"/><stop offset="100%" stopColor="#6ccf8f" stopOpacity=".02"/></linearGradient></defs>
                      <CartesianGrid strokeDasharray="4 4" stroke="#e8eee9"/>
                      <XAxis dataKey="time" tickLine={false} axisLine={false} tick={{fill:"#7b897f",fontSize:12}}/>
                      <YAxis domain={[0,70]} tickLine={false} axisLine={false} tick={{fill:"#7b897f",fontSize:12}}/>
                      <Tooltip contentStyle={{borderRadius:12,border:"1px solid #e3eae4",boxShadow:"0 10px 30px rgba(30,50,35,.08)"}}/>
                      <Area type="monotone" dataKey="moisture" stroke="#2c9b5a" strokeWidth={3} fill="url(#moistureFill)"/>
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="panel recommendation">
                <div className="panel-head"><div><span className="section-kicker">DECISION ENGINE</span><h3>Smart recommendation</h3></div><span className="ai-badge">AI</span></div>
                <div className={`recommend-card ${recommendation?.type || "good"}`}>
                  <div className="rec-icon">{recommendation?.type === "critical" ? "💧" : recommendation?.type === "warning" ? "🌦️" : "✓"}</div>
                  <div><strong>{recommendation?.title || "Analyzing conditions…"}</strong><p>{recommendation?.text}</p></div>
                </div>
                <div className="reason-list">
                  <Reason label="Soil moisture" value={`${data.moisture}%`} good={data.moisture >= cropInfo.moistureMin}/>
                  <Reason label="Rain probability" value={`${data.rainProbability}%`} good={data.rainProbability < 60}/>
                  <Reason label="Water tank" value={`${data.tankLevel}%`} good={data.tankLevel >= 20}/>
                </div>
                <button className="primary-btn" onClick={() => control("water")}>💧 Water now</button>
              </section>
            </div>

            <div className="bottom-grid">
              <section className="panel">
                <div className="panel-head"><div><span className="section-kicker">SOIL HEALTH</span><h3>Nutrient snapshot</h3></div><button className="text-btn" onClick={() => setPage("Soil & Nutrients")}>View details →</button></div>
                <div className="nutrients">
                  {nutrientStatus.map(([name,val,min]) => <Nutrient key={name} name={name} value={val} min={min}/>)}
                </div>
              </section>
              <section className="panel control-panel">
                <div className="panel-head"><div><span className="section-kicker">IRRIGATION</span><h3>Remote control</h3></div><span className={data.pump ? "status on" : "status"}>{data.pump ? "PUMP ON" : "PUMP OFF"}</span></div>
                <div className="control-row"><div><b>Automatic mode</b><span>System decides when to irrigate</span></div><button className={data.autoMode ? "switch on" : "switch"} onClick={() => control("toggle-auto")}><i></i></button></div>
                <div className="button-row"><button className="secondary-btn" onClick={() => control("stop")}>Stop</button><button className="primary-btn" onClick={() => control("water")}>Start pump</button></div>
              </section>
            </div>
          </>
        )}

        {page === "Analytics" && <Analytics history={history} data={data}/>}
        {page === "Irrigation" && <Irrigation data={data} recommendation={recommendation} onControl={control}/>}
        {page === "Soil & Nutrients" && <Soil data={data} nutrientStatus={nutrientStatus}/>}
      </section>
    </main>
  );
}

function Metric({icon,label,value,status,danger}) {
  return <div className="metric"><div className="metric-top"><span className="metric-icon">{icon}</span><span className={danger ? "metric-status danger" : "metric-status"}>{status}</span></div><span className="metric-label">{label}</span><strong>{value}</strong></div>
}
function Reason({label,value,good}) { return <div className="reason"><span>{label}</span><b className={good ? "good-text" : "bad-text"}>{good ? "✓" : "!"} {value}</b></div> }
function Nutrient({name,value,min}) {
  const good=value>=min;
  return <div className="nutrient"><div className="nutrient-head"><b>{name}</b><span>{value} mg/kg</span></div><div className="bar"><i style={{width:`${Math.min(100,value*1.5)}%`}}></i></div><small>{good ? "Within configured crop range" : "Below configured crop range"}</small></div>
}
function Analytics({history,data}) {
  return <div className="page-stack"><section className="panel large-panel"><div className="panel-head"><div><span className="section-kicker">HISTORICAL DATA</span><h3>Moisture analytics</h3></div><span className="date-chip">Simulated · Last 7 hours</span></div><div className="big-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={history}><defs><linearGradient id="bigFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2c9b5a" stopOpacity=".28"/><stop offset="100%" stopColor="#2c9b5a" stopOpacity=".02"/></linearGradient></defs><CartesianGrid strokeDasharray="4 4" stroke="#e8eee9"/><XAxis dataKey="time" tickLine={false} axisLine={false}/><YAxis domain={[0,70]} tickLine={false} axisLine={false}/><Tooltip/><Area type="monotone" dataKey="moisture" stroke="#2c9b5a" strokeWidth={3} fill="url(#bigFill)"/></AreaChart></ResponsiveContainer></div></section><div className="stats-row"><Metric icon="💧" label="Current moisture" value={`${data.moisture}%`} status="Live"/><Metric icon="🚿" label="Water used today" value="42 L" status="Simulated"/><Metric icon="♻️" label="Estimated water saved" value="18%" status="vs fixed schedule"/></div></div>
}
function Irrigation({data,recommendation,onControl}) {
  return <div className="page-stack"><section className="panel irrigation-hero"><span className="section-kicker">REMOTE IRRIGATION</span><h2>Control your field from anywhere.</h2><p>In the future, these commands can be connected directly to an ESP32/IoT irrigation controller.</p><div className="pump-display"><div className={data.pump ? "pump-orb running" : "pump-orb"}>💧</div><div><span>Pump status</span><strong>{data.pump ? "RUNNING" : "OFF"}</strong></div></div><div className="button-row"><button className="primary-btn" onClick={()=>onControl("water")}>Start irrigation</button><button className="secondary-btn" onClick={()=>onControl("stop")}>Stop irrigation</button></div></section><section className="panel"><div className="panel-head"><div><span className="section-kicker">RECOMMENDATION</span><h3>Current decision</h3></div></div><div className="recommend-card critical"><div className="rec-icon">🧠</div><div><strong>{recommendation?.title}</strong><p>{recommendation?.text}</p></div></div></section></div>
}
function Soil({data,nutrientStatus}) {
  return <div className="page-stack"><div className="metrics-grid"><Metric icon="🌱" label="Soil moisture" value={`${data.moisture}%`} status={data.moisture<30?"Low":"Healthy"} danger={data.moisture<30}/><Metric icon="🧪" label="Nitrogen" value={`${data.nutrients.nitrogen}`} status="mg/kg"/><Metric icon="🧪" label="Phosphorus" value={`${data.nutrients.phosphorus}`} status="mg/kg"/><Metric icon="🧪" label="Potassium" value={`${data.nutrients.potassium}`} status="mg/kg"/></div><section className="panel"><div className="panel-head"><div><span className="section-kicker">NUTRIENT INTELLIGENCE</span><h3>Crop nutrient profile</h3></div></div><div className="nutrient-detail-grid">{nutrientStatus.map(([name,val,min])=><div className="nutrient-detail" key={name}><span className="big-n">{name[0]}</span><div><strong>{name}</strong><b>{val} mg/kg</b><small>Configured minimum: {min} mg/kg</small></div><span className={val>=min?"pill good":"pill warn"}>{val>=min?"GOOD":"ATTENTION"}</span></div>)}</div></section></div>
}
