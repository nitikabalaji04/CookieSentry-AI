import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity, Shield, ShieldCheck, ShieldAlert, Cookie, Radar, Search,
  Bell, Settings, ChevronRight, ArrowUpRight, CircleDot, Clock3,
  Globe2, AlertTriangle, CheckCircle2, Fingerprint, Network,
  RefreshCw, Download, FileText, Menu, X, Zap, Maximize2,
  Minimize2, Info, ExternalLink
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, Tooltip
} from "recharts";
import "./App.css";
import { exportInvestigationPDF } from "./services/pdfExport";
import {
  checkHealth,
  analyzeCookies,
  analyzeSessions,
  runInvestigation
} from "./services/api";

const topology = [
  { id: "gateway", name: "Web Gateway", type: "Gateway", status: "healthy", x: 50, y: 48, detail: "Traffic routing and request inspection", ip: "192.168.1.10", risk: "Low" },
  { id: "cookies", name: "Cookie Layer", type: "Privacy", status: "warning", x: 25, y: 26, detail: "Cookie attributes and privacy exposure", ip: "192.168.1.24", risk: "Medium" },
  { id: "session", name: "Session Core", type: "Authentication", status: "critical", x: 76, y: 24, detail: "Authentication and session activity", ip: "192.168.1.42", risk: "High" },
  { id: "api", name: "API Node", type: "API", status: "healthy", x: 24, y: 76, detail: "Application API security", ip: "192.168.1.30", risk: "Low" },
  { id: "identity", name: "Identity Hub", type: "Identity", status: "healthy", x: 77, y: 75, detail: "Identity and access events", ip: "192.168.1.18", risk: "Low" }
];

const sessionEvents = [
  ...Array.from({length: 5}, (_, i) => ({event_id: `EVT00${i+1}`, user_id: "user_101", ip_address: "192.0.2.10", timestamp: `2026-11-28T10:0${Math.floor(i/2)}:${i%2 ? "30" : "00"}Z`, event_type: "login_failed"})),
  {event_id:"EVT006",user_id:"user_101",session_id:"SESSION_001",ip_address:"192.0.2.10",timestamp:"2026-11-28T10:02:30Z",event_type:"login_success"},
  {event_id:"EVT007",user_id:"user_101",session_id:"SESSION_001",ip_address:"192.0.2.20",timestamp:"2026-11-28T10:03:00Z",event_type:"resource_access",resource:"/account/settings"},
  {event_id:"EVT008",user_id:"user_102",session_id:"SESSION_002",ip_address:"192.0.2.30",timestamp:"2026-11-28T10:04:00Z",event_type:"login_success"},
  {event_id:"EVT009",user_id:"user_102",session_id:"SESSION_002",ip_address:"192.0.2.30",timestamp:"2026-11-28T10:05:00Z",event_type:"resource_access",resource:"/dashboard"}
];

const cookieData = [
  {
    name: "session_id",
    domain: "demo.example.com",
    secure: true,
    httpOnly: true,
    sameSite: "Strict",
    purpose: "authentication",
    isSession: true,
    risk: "Low"
  },
  {
    name: "user_token",
    domain: "demo.example.com",
    secure: true,
    httpOnly: false,
    sameSite: "None",
    purpose: "authentication",
    isSession: true,
    risk: "High"
  },
  {
    name: "analytics_id",
    domain: "demo.example.com",
    secure: false,
    httpOnly: false,
    sameSite: "Lax",
    purpose: "analytics",
    isSession: false,
    risk: "Medium"
  },
  {
    name: "preferences",
    domain: "demo.example.com",
    secure: true,
    httpOnly: false,
    sameSite: "Lax",
    purpose: "preferences",
    isSession: false,
    risk: "Low"
  }
];

const cookiePayload = cookieData.map(c => ({name:c.name,domain:c.domain,secure:c.secure,http_only:c.httpOnly,same_site:c.sameSite,purpose:c.purpose,is_session:c.isSession}));
const fmt = n => n == null ? "--" : String(n).padStart(2,"0");
const activityData = Object.entries(sessionEvents.reduce((a,e)=>{const t=e.timestamp.slice(11,16); a[t]=(a[t]||0)+1; return a;},{})).map(([time,events])=>({time,events}));
function Notice({error,loading}) { return error ? <div className="inline-notice red-text" role="alert">{error}</div> : loading ? <div className="inline-notice" role="status">Working…</div> : null; }
function useTask(fn) {
  const [data,setData]=useState(null), [loading,setLoading]=useState(false), [error,setError]=useState("");
  async function run(){setLoading(true);setError("");try {const result=await fn();setData(result);return result;} catch(e){setError(e.message || String(e));} finally{setLoading(false);}}
  return {data,loading,error,run};
}

function StatusTag({ status, children }) {
  return <span className={`status-tag ${status.toLowerCase()}`}>{children || status}</span>;
}

function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="section-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

function Observatory({ selected, onSelect, nodes }) {
  return (
    <div className="observatory">
      <div className="orbit-label orbit-label-one">EXTERNAL NETWORK</div>
      <div className="orbit-label orbit-label-two">INTERNAL SYSTEMS</div>
      <div className="orbit orbit-one" />
      <div className="orbit orbit-two" />
      <div className="orbit orbit-three" />
      <div className="orbit orbit-four" />

      <div className="orbit-center">
        <div className="core-ring">
          <div className="core-inner"><Shield size={27} /></div>
        </div>
        <span>CORE</span>
        <small>SECURITY ENGINE</small>
      </div>

      <svg className="orbit-connections" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {nodes.map((node) => (
          <line key={node.id} x1="50" y1="48" x2={node.x} y2={node.y} />
        ))}
      </svg>

      {nodes.map((node) => (
        <button
          key={node.id}
          className={`orbit-node ${node.status} ${selected === node.id ? "selected" : ""}`}
          style={{ left: `${node.x}%`, top: `${node.y}%` }}
          onClick={() => onSelect(node.id)}
          aria-label={`Select ${node.name}`}
          aria-pressed={selected === node.id}
          title={`Inspect ${node.name}`}
        >
          <span className="node-pulse" />
          <span className="node-dot" />
          <span className="node-label">{node.name}</span>
        </button>
      ))}

      <div className="observatory-bottom">
        <div className="observatory-legend">
          <span><i className="legend-dot healthy" /> Healthy</span>
          <span><i className="legend-dot warning" /> Warning</span>
          <span><i className="legend-dot critical" /> Critical</span>
        </div>
        <div className="observatory-coordinates">LAT 12.9716° N · LONG 77.5946° E</div>
      </div>
    </div>
  );
}

function Dashboard({ selectedNode, setSelectedNode, setPage, cookieTask, sessionTask, onRefresh }) {
  const c=cookieTask.data, t=sessionTask.data;
  const risk = c ? c.high_risk ? "High" : c.medium_risk ? "Medium" : "Low" : "Unknown";
  const nodes = topology.map(n=>{const r=n.id==="cookies"?risk:n.id==="session"?(t?.risk_level||"Unknown"):"Unknown";return {...n,risk:r,status:r==="High"?"critical":r==="Medium"?"warning":r==="Low"?"healthy":"demo"};});
  const events=(t?.findings||[]).map(f=>({title:f.type,time:f.severity,source:f.user_id,level:"critical",destination:"sessions"}));
  const selected = nodes.find((node) => node.id === selectedNode) || nodes[0];

  const investigate = (destination) => setPage(destination);

  return (
    <>
      <div className="page-intro">
        <div>
          <div className="eyebrow"><span className="eyebrow-line" /> NETWORK OBSERVATORY / 01</div>
          <h1>The <span>Watchtower.</span></h1>
          <p>Monitor your digital universe. Investigate every signal.</p>
        </div>
        <div className="intro-actions">
          <StatusTag status="demo">DEMO ENVIRONMENT</StatusTag>
          <button className="icon-button" title="Refresh overview" aria-label="Refresh overview" onClick={onRefresh} disabled={cookieTask.loading || sessionTask.loading}>
            <RefreshCw size={16} className={cookieTask.loading || sessionTask.loading ? "refresh-icon" : ""} />
          </button>
        </div>
      </div>

      <Notice error={cookieTask.error || sessionTask.error} loading={cookieTask.loading || sessionTask.loading} />
      {c && t && <div className="refresh-notice">Analysis of simulated inputs completed.</div>}

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-top"><span>SIMULATED NODES</span><Network size={17} /></div>
          <div className="stat-value">05 <small>/ 05</small></div>
          <div className="stat-foot"><span className="mint-text"><CircleDot size={11} /> Illustrative topology</span></div>
        </div>
        <div className="stat-card">
          <div className="stat-top"><span>SECURITY ALERTS</span><ShieldAlert size={17} /></div>
          <div className="stat-value">{fmt(t?.total_alerts)}</div>
          <div className="stat-foot"><span className="red-text">{fmt(t?.high_risk_alerts)} high-risk alerts</span><span>Demo data</span></div>
        </div>
        <div className="stat-card">
          <div className="stat-top"><span>COOKIE EXPOSURES</span><Cookie size={17} /></div>
          <div className="stat-value">{fmt(c ? c.high_risk+c.medium_risk : null)}</div>
          <div className="stat-foot"><span className="amber-text">Requires review</span><span>{fmt(c?.total_cookies)} cookies analyzed</span></div>
        </div>
        <div className="stat-card">
          <div className="stat-top"><span>SESSION EVENTS</span><Activity size={17} /></div>
          <div className="stat-value">{fmt(t?.total_events)}</div>
          <div className="stat-foot"><span className="cyan-text">Simulated events</span><span>Sample timeline</span></div>
        </div>
      </div>

      <div className="dashboard-grid">
        <section className="panel observatory-panel">
          <div className="panel-header">
            <div><div className="panel-title">NETWORK OBSERVATORY</div><div className="panel-subtitle">Interactive system topology</div></div>
            <span className="live-indicator"><i /> SIMULATED</span>
          </div>
          <Observatory selected={selectedNode} onSelect={setSelectedNode} nodes={nodes} />
        </section>

        <section className="panel node-panel">
          <div className="panel-header">
            <div><div className="panel-title">NODE INTELLIGENCE</div><div className="panel-subtitle">Selected system details</div></div>
            <Radar size={18} className="muted-icon" />
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={selected.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="node-details">
              <div className="node-detail-icon"><Globe2 size={23} /></div>
              <h3>{selected.name}</h3>
              <p>{selected.detail}</p>
              <div className="detail-list">
                <div><span>NODE ID</span><strong>{selected.id.toUpperCase()}-01</strong></div>
                <div><span>CLASSIFICATION</span><strong>{selected.type}</strong></div>
                <div><span>NETWORK ADDRESS</span><strong>{selected.ip}</strong></div>
                <div><span>RISK LEVEL</span><StatusTag status={selected.status}>{selected.risk}</StatusTag></div>
              </div>
              <button className="text-button" onClick={() => investigate(selected.id === "cookies" ? "cookies" : selected.id === "session" ? "sessions" : "reports")}>
                Investigate node <ArrowUpRight size={15} />
              </button>
            </motion.div>
          </AnimatePresence>
        </section>
      </div>

      <div className="bottom-grid">
        <section className="panel chart-panel">
          <div className="panel-header">
            <div><div className="panel-title">NETWORK ACTIVITY</div><div className="panel-subtitle">Event volume · Simulated log (UTC)</div></div>
            <span className="chart-period">SAMPLE <ChevronRight size={13} /></span>
          </div>
          <div className="chart-area">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData}>
                <defs>
                  <linearGradient id="activityGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#50E6FF" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#50E6FF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" tick={{ fill: "#71829d", fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "#101A2C", border: "1px solid #26344A", borderRadius: 8, color: "#EAF3FF" }} />
                <Area type="monotone" dataKey="events" stroke="#50E6FF" strokeWidth={2} fill="url(#activityGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel alerts-panel">
          <div className="panel-header">
            <div><div className="panel-title">PRIORITY SIGNALS</div><div className="panel-subtitle">Select a signal to investigate</div></div>
            <button className="text-button compact" onClick={() => setPage("reports")}>View all <ArrowUpRight size={14} /></button>
          </div>
          <div className="signal-list">
            {!events.length && <p>No alerts available. Refresh to analyze.</p>}{events.slice(0, 3).map((event, i) => (
              <button className="signal-item" key={i} onClick={() => investigate(event.destination)}>
                <span className={`signal-icon ${event.level}`}><AlertTriangle size={15} /></span>
                <span className="signal-copy"><strong>{event.title}</strong><small>{event.time} · {event.source}</small></span>
                <ChevronRight size={15} className="signal-arrow" />
              </button>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

function CookieAnalyzer({task}) {
  const [selectedCookie,setSelectedCookie]=useState("user_token");
  const [filter,setFilter]=useState("All");
  const {data:analysisResult,loading,error,run:runAnalysis}=task;
  const cookies=cookieData.map(c=>{const a=analysisResult?.results.find(x=>x.cookie_name===c.name && x.domain===c.domain);return {...c,risk:a?.security?.risk_level||"Pending",security:a?.security,privacy:a?.privacy};});
  const visible=cookies.filter(c=>filter==="All"||c.risk===filter);
  const current=visible.find(c=>c.name===selectedCookie)||visible[0]||null;

  return (
    <>
      <SectionHeading eyebrow="PRIVACY INTELLIGENCE / 02" title="Cookie Analyzer" description="Inspect cookie attributes, identify privacy weaknesses, and understand exposure." action={<StatusTag status="demo">SAMPLE DATA</StatusTag>} />

      <div className="cookie-summary-grid">
  <div className="mini-stat">
    <Cookie />
    <div>
      <strong>
        {analysisResult ? String(analysisResult.total_cookies).padStart(2, "0") : "--"}
      </strong>
      <span>Cookies analyzed</span>
    </div>
  </div>

  <div className="mini-stat">
    <ShieldCheck />
    <div>
      <strong>
        {analysisResult ? String(analysisResult.low_risk).padStart(2, "0") : "--"}
      </strong>
      <span>Low-risk cookies</span>
    </div>
  </div>

  <div className="mini-stat danger">
    <ShieldAlert />
    <div>
      <strong>
        {analysisResult ? String(analysisResult.high_risk).padStart(2, "0") : "--"}
      </strong>
      <span>High-risk cookies</span>
    </div>
  </div>
</div>

      <section className="panel table-panel">
        <div className="panel-header table-toolbar">
          <div><div className="panel-title">COOKIE INVENTORY</div><div className="panel-subtitle">Select a cookie to inspect its configuration</div></div>
          <div className="toolbar-actions">
            <select aria-label="Filter cookies by risk" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option>All</option><option>High</option><option>Medium</option><option>Low</option>
            </select>
            <button
  className="primary-button"
  onClick={runAnalysis}
  disabled={loading}
>
  <Search size={15} />
  {loading ? "Analyzing..." : "Run analysis"}
</button>
          </div>
        </div>

        {error && (
  <div className="inline-notice red-text">
    <AlertTriangle size={15} />
    {error}
  </div>
)}

        {analysisResult && (
          <div className="inline-notice">
            <CheckCircle2 size={15} /> Backend analysis completed · {analysisResult.total_cookies} simulated cookies reviewed
          </div>
        )}

        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>COOKIE NAME</th><th>SECURE</th><th>HTTPONLY</th><th>SAMESITE</th><th>RISK</th><th>DETAIL</th></tr>
            </thead>
            <tbody>
              {visible.map((cookie) => (
                <tr
                  key={cookie.name}
                  className={current?.name === cookie.name ? "selected-row" : ""}
                  onClick={() => setSelectedCookie(cookie.name)}
                  onKeyDown={(e) => e.key === "Enter" && setSelectedCookie(cookie.name)}
                  tabIndex={0}
                  aria-selected={current?.name === cookie.name}
                >
                  <td><strong className="cookie-name">{cookie.name}</strong><small>{cookie.purpose}</small></td>
                  <td><StatusTag status={cookie.secure ? "healthy" : "critical"}>{cookie.secure ? "Yes" : "No"}</StatusTag></td>
                  <td><StatusTag status={cookie.httpOnly ? "healthy" : "warning"}>{cookie.httpOnly ? "Yes" : "No"}</StatusTag></td>
                  <td><span className="mono">{cookie.sameSite}</span></td>
                  <td><StatusTag status={cookie.risk}>{cookie.risk}</StatusTag></td>
                  <td><ChevronRight size={15} /></td>
                </tr>
              ))}
              {visible.length === 0 && <tr><td colSpan="6" className="empty-state">No cookies match this filter.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {current && (
        <section className="panel cookie-detail">
          <div className="panel-header">
            <div><div className="panel-title">COOKIE INSPECTION</div><div className="panel-subtitle">Configuration details · {current.name}</div></div>
            <StatusTag status={current.risk}>{current.risk} risk</StatusTag>
          </div>
          <div className="cookie-detail-grid">
            <div className="cookie-attributes">
              <div><span>Secure</span><strong className={current.secure ? "mint-text" : "red-text"}>{current.secure ? "Enabled" : "Disabled"}</strong></div>
              <div><span>HttpOnly</span><strong className={current.httpOnly ? "mint-text" : "amber-text"}>{current.httpOnly ? "Enabled" : "Disabled"}</strong></div>
              <div><span>SameSite</span><strong>{current.sameSite}</strong></div>
              <div><span>Purpose</span><strong>{current.purpose}</strong></div>
            </div>
            <div className="finding-box">
              <div className="finding-heading"><AlertTriangle size={16}/> SECURITY FINDINGS</div>
              {!current.security ? <p>Click Run analysis to inspect this cookie.</p> : <>
                {!current.security.findings.length && <p>No issues detected by current rules.</p>}
                {current.security.findings.map((f,i)=><div key={i} style={{marginBottom:16}}><strong>{f.issue}</strong> <StatusTag status={f.severity}/><p>{f.description}</p><div className="fix-note"><strong>RECOMMENDED FIX</strong><p>{f.recommendation}</p></div></div>)}
                {current.privacy && <><div className="finding-heading">PRIVACY ANALYSIS</div><p>Category: {current.privacy.category}</p><StatusTag status={current.privacy.privacy_risk}/><p>{current.privacy.description}</p><div className="fix-note"><strong>PRIVACY RECOMMENDATION</strong><p>{current.privacy.recommendation}</p></div></>}
                <small>Simulated metadata; findings do not confirm compromise.</small>
              </>}
            </div>

          </div>
        </section>
      )}
    </>
  );
}

function SessionInvestigator({task,onNavigate}) {
  const [expanded,setExpanded]=useState(0);
  const {data,loading,error,run}=task;
  const flagged=new Set((data?.findings||[]).flatMap(f=>f.evidence));
  return <>
    <SectionHeading eyebrow="BEHAVIORAL INTELLIGENCE / 03" title="Session Investigator" description="Analyze simulated authentication and session logs." action={<button className="primary-button" disabled={loading} onClick={run}><Search size={15}/>{loading?"Analyzing…":"Run session analysis"}</button>}/>
    <Notice error={error} loading={loading}/>
    <div className="session-summary">
      <div className="session-score panel"><div className="eyebrow">THREAT ASSESSMENT</div><div className="score-value">{data?.risk_level?.toUpperCase()||"--"}</div><p>Rule-based assessment of simulated logs.</p></div>
      <div className="session-metric panel"><span>FAILED LOGINS</span><strong>{fmt(sessionEvents.filter(e=>e.event_type==="login_failed").length)}</strong><small>Sample input</small></div>
      <div className="session-metric panel"><span>SUCCESSFUL LOGINS</span><strong>{fmt(sessionEvents.filter(e=>e.event_type==="login_success").length)}</strong><small>Sample input</small></div>
      <div className="session-metric panel"><span>FLAGGED EVENTS</span><strong>{fmt(data?flagged.size:null)}</strong><small>Unique evidence IDs</small></div>
    </div>
    <div className="investigation-grid">
      <section className="panel timeline-panel"><div className="panel-header"><div><div className="panel-title">EVENT TIMELINE</div><div className="panel-subtitle">Simulated logs · UTC</div></div><Clock3 size={17}/></div><div className="timeline">
      {sessionEvents.map((e,i)=><button key={e.event_id} className={`timeline-event ${expanded===i?"active":""}`} onClick={()=>setExpanded(i)} aria-expanded={expanded===i}><span className={`timeline-marker ${flagged.has(e.event_id)?"critical":"healthy"}`}/><span className="timeline-content"><span className="timeline-time">{e.timestamp.slice(11,19)}</span><strong>{e.event_type.replaceAll("_"," ")}</strong><small>{e.user_id}</small>{expanded===i&&<span className="timeline-expanded">{e.event_id} · {e.ip_address} · {e.resource||e.session_id||"Authentication"}</span>}</span><ChevronRight size={15}/></button>)}
      </div></section>
      <section className="panel investigation-panel"><div className="panel-header"><div><div className="panel-title">DETECTION FINDINGS</div><div className="panel-subtitle">Backend rule engine</div></div><Zap size={17}/></div><div className="ai-note">
      {!data?<p>Run session analysis to see findings.</p>:<><h3>{data.total_alerts} alerts</h3>{!data.findings.length&&<p>No alerts detected by current rules.</p>}{data.findings.map((f,i)=><div className="finding-box" key={i}><strong>{f.type}</strong> <StatusTag status={f.severity}/><p>{f.description}</p><p>Evidence: {f.evidence.join(", ")}</p><div className="fix-note"><strong>RECOMMENDATION</strong><p>{f.recommendation}</p></div></div>)}</>}
      <button className="text-button" onClick={()=>onNavigate("reports")}>Open AI investigation <ArrowUpRight size={15}/></button><small className="disclaimer">Alerts are not proof of compromise.</small></div></section>
    </div>
  </>;
}
function Reports({task,onNavigate}) {
  const {data,loading,error,run}=task;
  const [exportError, setExportError] = useState("");

function downloadPDF() {
  setExportError("");

  try {
    exportInvestigationPDF(data);
  } catch (err) {
    setExportError(err.message);
    console.error("PDF export failed:", err);
  }
}
  function download(){if(!data)return;const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="cookiesentry-investigation.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  return <>
    <SectionHeading eyebrow="SECURITY CASE FILES / 04" title="Investigation Reports" description="Run the agent on simulated cookie and session evidence." action={<button className="primary-button" disabled={loading} onClick={run}><Zap size={15}/>{loading?"Investigating…":"Run AI investigation"}</button>}/>
    <Notice error={error} loading={loading}/>
    <div className="report-layout">
      <section className="panel report-list"><div className="panel-header"><div><div className="panel-title">AGENT WORKFLOW</div><div className="panel-subtitle">{data?.decision_mode||"Awaiting investigation"}</div></div></div>
      {(data?.selected_tools||[]).map(tool=><div className="report-row" key={tool}><span className="report-row-content"><strong>{tool.replaceAll("_"," ")}</strong><small>{data.execution_log?.find(e=>e.tool===tool)?.status||"Not executed"}</small></span></div>)}
      {data && (
  <div style={{
    padding: 16,
    display: "flex",
    flexDirection: "column",
    gap: 10
  }}>

    <button
      className="primary-button"
      onClick={downloadPDF}
      disabled={loading}
    >
      <Download size={15} />
      Export PDF
    </button>

    <button
      className="secondary-button"
      onClick={download}
      disabled={loading}
    >
      <FileText size={15} />
      Export JSON
    </button>

    <button
      className="secondary-button"
      onClick={() => window.print()}
    >
      Print report
    </button>

    {exportError && (
      <p className="red-text">{exportError}</p>
    )}

  </div>
)}
      </section>
      <section className="panel report-detail"><div className="panel-header"><div><div className="panel-title">INVESTIGATION SUMMARY</div><div className="panel-subtitle">{data?.analysis_mode||"Not generated"}</div></div></div><div className="report-document"><FileText size={25} className="cyan-text"/>
      {!data?<p>Run AI investigation to generate a report. This may take a few minutes.</p>:<><h2>{data.analysis_mode}</h2><p>Status: {data.status}</p>{data.message&&<p>{data.message}</p>}<div className="detail-list"><div><span>COOKIES</span><strong>{data.evidence?.total_cookies}</strong></div><div><span>EVENTS</span><strong>{data.evidence?.total_events}</strong></div><div><span>SESSION ALERTS</span><strong>{data.evidence?.session_alerts}</strong></div></div><div className="finding-box" style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{data.investigation_report}</div><details><summary>Tool evidence and results</summary><pre style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{JSON.stringify(data.tool_results,null,2)}</pre></details></>}
      <button className="text-button" onClick={()=>onNavigate("sessions")}>Open session investigation <ExternalLink size={14}/></button><small className="disclaimer">Simulated evidence only. No automated remediation. Reports are held in memory until reload.</small></div></section>
    </div>
  </>;
}


export default function App() {
  const [page, setPage] = useState("overview");
  const [selectedNode, setSelectedNode] = useState("session");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const cookieTask=useTask(()=>analyzeCookies(cookiePayload));
  const sessionTask=useTask(()=>analyzeSessions(sessionEvents));
  const reportTask=useTask(()=>runInvestigation(cookiePayload,sessionEvents));
  const [health,setHealth]=useState("Checking");
  useEffect(()=>{let active=true;async function ping(){try{const h=await checkHealth();if(active)setHealth(h.status==="healthy"?"Connected":"Unhealthy");}catch{if(active)setHealth("Offline");}}ping();const timer=setInterval(ping,15000);return()=>{active=false;clearInterval(timer);};},[]);
  function refresh(){if(!cookieTask.loading)cookieTask.run();if(!sessionTask.loading)sessionTask.run();}
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  const navigation = [
    { id: "overview", label: "Overview", icon: Radar },
    { id: "cookies", label: "Cookie Analyzer", icon: Cookie },
    { id: "sessions", label: "Session Investigator", icon: Fingerprint },
    { id: "reports", label: "Investigation Reports", icon: FileText }
  ];

  const pageTitles = {
    overview: "Overview",
    cookies: "Cookie Analyzer",
    sessions: "Session Investigator",
    reports: "Investigation Reports"
  };

  const navigate = (destination) => {
    setPage(destination);
    setSidebarOpen(false);
    setNotificationsOpen(false);
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setFullscreen(true);
      } else {
        await document.exitFullscreen();
        setFullscreen(false);
      }
    } catch {
      setFullscreen(Boolean(document.fullscreenElement));
    }
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Shield size={21} /></div>
          <div>
            <strong>COOKIE<span>SENTRY</span></strong>
            <small>CYBER INTELLIGENCE SYSTEM</small>
          </div>
          <button className="mobile-close" onClick={() => setSidebarOpen(false)} aria-label="Close navigation"><X size={19} /></button>
        </div>

        <div className="sidebar-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button key={id} className={page === id ? "nav-item active" : "nav-item"} onClick={() => navigate(id)} aria-current={page === id ? "page" : undefined}>
              <Icon size={18} /><span>{label}</span>{page === id && <span className="nav-active-line" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="system-card">
            <div className="system-card-top"><span className="system-dot" style={{background:health==="Connected"?"#50e6aa":"#f59e0b"}} /> SYSTEM STATUS</div>
            <strong>Backend: {health}</strong>
            <small>Demo environment · v1.0</small>
          </div>
          <div className="profile">
            <div className="profile-avatar">CS</div>
            <div><strong>Security Analyst</strong><small>Local workspace</small></div>
            <Settings size={16} />
          </div>
        </div>
      </aside>

      {sidebarOpen && <button className="sidebar-overlay" onClick={() => setSidebarOpen(false)} aria-label="Close navigation overlay" />}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Open navigation"><Menu size={20} /></button>
            <span className="breadcrumb">WORKSPACE</span>
            <ChevronRight size={14} />
            <strong>{pageTitles[page]}</strong>
          </div>

          <div className="topbar-right">
            <span className="environment-label"><i /> DEMO MODE</span>

            <div className="notification-wrap">
              <button
                className={`icon-button notification-button ${notificationsOpen ? "active" : ""}`}
                title="Notifications"
                aria-label="Toggle notifications"
                aria-expanded={notificationsOpen}
                onClick={() => setNotificationsOpen((open) => !open)}
              >
                <Bell size={17} /><i />
              </button>

              <AnimatePresence>
                {notificationsOpen && (
                  <motion.div className="notification-popover" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}>
                    <div className="notification-heading">
                      <strong>Security notifications</strong>
                      <span>DEMO</span>
                    </div>
                    <button onClick={() => navigate("sessions")}><span className="notification-dot critical"/><span><strong>Session alerts</strong><small>{fmt(sessionTask.data?.total_alerts)} detected</small></span><ChevronRight size={14}/></button>
                    <button onClick={() => navigate("cookies")}><span className="notification-dot warning"/><span><strong>High-risk cookies</strong><small>{fmt(cookieTask.data?.high_risk)} detected</small></span><ChevronRight size={14}/></button>
                    <p>Results from simulated inputs; refresh overview to analyze.</p>

                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {page === "overview" && (
              <button className="icon-button fullscreen-button" title={fullscreen ? "Exit fullscreen" : "Enter fullscreen"} aria-label="Toggle fullscreen" onClick={toggleFullscreen}>
                {fullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>
            )}
            <div className="top-avatar">CS</div>
          </div>
        </header>

        <div className="content-area">
          <AnimatePresence mode="wait">
            <motion.div key={page} className="page-content" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
              {page === "overview" && (
                <Dashboard
                  selectedNode={selectedNode}
                  setSelectedNode={setSelectedNode}
                  setPage={navigate}
                  cookieTask={cookieTask}
                  sessionTask={sessionTask}
                  onRefresh={refresh}
                />
              )}
              {page === "cookies" && <CookieAnalyzer task={cookieTask} />}
              {page === "sessions" && <SessionInvestigator task={sessionTask} onNavigate={navigate} />}
              {page === "reports" && <Reports task={reportTask} onNavigate={navigate} />}
            </motion.div>
          </AnimatePresence>

          <footer className="app-footer">
            <span>COOKIE SENTRY AI <span className="footer-divider">/</span> CYBER INTELLIGENCE SYSTEM</span>
            <span>DEMO DATA · NOT LIVE MONITORING</span>
          </footer>
        </div>
      </main>
    </div>
  );
}