import { useEffect, useMemo, useState } from 'react';
import {
  Activity, Bot, CheckCircle2, CircleHelp, Clock3, Command, Cpu,
  FileText, GitBranch, Layers3, Play, Plus, RefreshCw, ShieldCheck,
  Sparkles, Terminal, Workflow, XCircle
} from 'lucide-react';

const API = 'http://localhost:8000';
const agentMeta = [
  { name: 'Planner Agent', role: 'Breaks objectives into tasks', icon: GitBranch },
  { name: 'Research Agent', role: 'Builds context and requirements', icon: FileText },
  { name: 'Execution Agent', role: 'Processes the planned work', icon: Cpu },
  { name: 'Validation Agent', role: 'Checks output quality', icon: ShieldCheck },
];

function App() {
  const [objective, setObjective] = useState('');
  const [runs, setRuns] = useState([]);
  const [active, setActive] = useState(null);
  const [loading, setLoading] = useState(false);
  const [apiOnline, setApiOnline] = useState(false);
  const [error, setError] = useState('');

  async function refresh() {
    try {
      const [health, history] = await Promise.all([
        fetch(`${API}/api/health`), fetch(`${API}/api/runs`)
      ]);
      setApiOnline(health.ok);
      if (history.ok) {
        const data = await history.json();
        setRuns(data);
        if (active) setActive(data.find(r => r.run_id === active.run_id) || active);
      }
      setError('');
    } catch {
      setApiOnline(false);
    }
  }

  useEffect(() => { refresh(); }, []);

  async function startRun(e) {
    e?.preventDefault();
    if (objective.trim().length < 8 || loading) return;
    setLoading(true); setError('');
    try {
      const response = await fetch(`${API}/api/runs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ objective: objective.trim(), require_approval: true })
      });
      if (!response.ok) throw new Error('Could not start run. Check that the backend is running.');
      const result = await response.json();
      setActive(result); setRuns(prev => [result, ...prev]); setObjective('');
    } catch (err) { setError(err.message || 'Something went wrong.'); }
    finally { setLoading(false); }
  }

  async function approval(approved) {
    if (!active) return;
    try {
      const response = await fetch(`${API}/api/runs/${active.run_id}/approval?approved=${approved}`, { method: 'POST' });
      if (!response.ok) throw new Error('Approval update failed.');
      const result = await response.json(); setActive(result);
      setRuns(prev => prev.map(r => r.run_id === result.run_id ? result : r));
    } catch (err) { setError(err.message); }
  }

  async function retry() {
    if (!active) return;
    setLoading(true);
    try {
      const response = await fetch(`${API}/api/runs/${active.run_id}/retry`, { method: 'POST' });
      if (!response.ok) throw new Error('Retry failed.');
      const result = await response.json(); setActive(result); setRuns(prev => [result, ...prev]);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  const completedTasks = active?.plan?.filter(t => t.status === 'completed').length || 0;
  const progress = active?.plan?.length ? Math.round(completedTasks / active.plan.length * 100) : 0;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><Command size={20}/></div><div><b>AgentOS</b><small>INTELLIGENCE WORKSPACE</small></div></div>
        <div className="workspace-label">WORKSPACE</div>
        <button className="nav-item selected"><Workflow size={17}/> Overview <span className="nav-dot"/></button>
        <button className="nav-item" onClick={() => document.getElementById('agents')?.scrollIntoView({behavior:'smooth'})}><Bot size={17}/> Agents</button>
        <button className="nav-item" onClick={() => document.getElementById('history')?.scrollIntoView({behavior:'smooth'})}><Clock3 size={17}/> Run history</button>
        <div className="sidebar-bottom">
          <div className="connection"><span className={apiOnline ? 'online-dot' : 'offline-dot'}/><div><b>{apiOnline ? 'Backend connected' : 'Backend offline'}</b><small>{apiOnline ? 'Local API · Port 8000' : 'Start the FastAPI server'}</small></div></div>
          <div className="profile"><div className="avatar">A</div><div><b>Local workspace</b><small>Demo environment</small></div><span className="more">•••</span></div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar"><div className="crumb">Workspace <span>/</span> <b>Overview</b></div><div className="top-actions"><span className="env-pill"><span/> DEMO MODE</span><button className="icon-btn" onClick={refresh} title="Refresh"><RefreshCw size={16}/></button><div className="avatar small">A</div></div></header>
        <div className="content">
          <section className="welcome"><div><div className="eyebrow"><Sparkles size={14}/> AUTONOMOUS EXECUTION PLATFORM</div><h1>Make work happen<br/><span>through intelligent agents.</span></h1><p>Describe an objective. AgentOS plans, coordinates, executes, and validates the work.</p></div><div className="orb-wrap"><div className="orb"><div className="orb-core"><Command size={31}/></div></div><span className="orbit-label one">PLAN</span><span className="orbit-label two">EXECUTE</span><span className="orbit-label three">VERIFY</span></div></section>

          <section className="composer panel">
            <div className="section-top"><div><div className="section-kicker">NEW WORKFLOW</div><h2>What would you like to accomplish?</h2></div><span className="shortcut"><Command size={12}/> OBJECTIVE</span></div>
            <form onSubmit={startRun}>
              <textarea value={objective} onChange={e => setObjective(e.target.value)} placeholder="e.g. Research the latest trends in AI agents and prepare a concise technical briefing..." rows="3"/>
              <div className="composer-footer"><span><Sparkles size={14}/> Your objective will be decomposed into agent tasks.</span><button className="primary-btn" disabled={loading || objective.trim().length < 8}>{loading ? <><RefreshCw className="spin" size={15}/> Working...</> : <><Play size={15} fill="currentColor"/> Run workflow</>}</button></div>
            </form>
            {error && <div className="error-line"><XCircle size={14}/>{error}</div>}
          </section>

          <section className="stats-grid">
            <div className="stat panel"><div className="stat-icon teal"><Workflow size={17}/></div><div><small>TOTAL WORKFLOWS</small><strong>{runs.length.toString().padStart(2,'0')}</strong><span>In this session</span></div></div>
            <div className="stat panel"><div className="stat-icon purple"><Bot size={17}/></div><div><small>ACTIVE AGENTS</small><strong>04</strong><span>Specialized roles</span></div></div>
            <div className="stat panel"><div className="stat-icon amber"><Activity size={17}/></div><div><small>LAST RUN STATUS</small><strong className="status-word">{active ? active.status.replace('_',' ') : '—'}</strong><span>{active ? `Run #${active.run_id}` : 'Awaiting objective'}</span></div></div>
          </section>

          <section id="agents" className="section-block"><div className="section-heading"><div><div className="section-kicker">ORCHESTRATION LAYER</div><h2>Meet your agents</h2></div><span className="muted-label">SEQUENTIAL PIPELINE</span></div>
            <div className="agent-grid">{agentMeta.map((a, i) => {const Icon=a.icon; const event=active?.events?.find(e=>e.agent===a.name && e.status==='completed'); return <div className="agent-card panel" key={a.name}><div className="agent-card-top"><div className={`agent-icon agent-${i}`}><Icon size={19}/></div><span className={event ? 'state done' : 'state idle'}>{event ? 'COMPLETED' : 'STANDBY'}</span></div><h3>{a.name}</h3><p>{a.role}</p><div className="agent-foot"><span>AGENT 0{i+1}</span><span className="agent-ready"><i/> {event ? 'Ready' : 'Available'}</span></div></div>})}</div>
          </section>

          <section className="section-block run-layout">
            <div className="run-main"><div className="section-heading"><div><div className="section-kicker">LIVE OBSERVABILITY</div><h2>Execution monitor</h2></div>{active && <span className="run-id">RUN #{active.run_id}</span>}</div>
              <div className="panel monitor">
                {!active ? <div className="empty-state"><div className="empty-icon"><Terminal size={22}/></div><b>No workflow selected</b><span>Submit an objective to see the agent execution trace.</span></div> :
                <><div className="monitor-title"><div><b>{active.objective}</b><small>Agent execution trace</small></div><span className={`status-pill ${active.status}`}>{active.status.replace('_',' ')}</span></div>
                  <div className="progress-line"><div style={{width:`${progress}%`}}/></div><div className="progress-caption"><span>{completedTasks} of {active.plan.length} tasks completed</span><b>{progress}%</b></div>
                  <div className="timeline">{active.events.map((ev,i)=><div className="timeline-row" key={i}><div className="timeline-icon"><CheckCircle2 size={15}/></div><div><b>{ev.agent}</b><p>{ev.message}</p></div><time>{ev.status.toUpperCase()}</time></div>)}</div>
                  <div className="result-box"><div className="result-head"><b><FileText size={15}/> Validation report</b><span>{active.validation.startsWith('PASS') ? 'PASSED' : 'REVIEW'}</span></div><p>{active.validation}</p></div>
                  {active.status === 'awaiting_approval' && <div className="approval-box"><div><b>Human approval required</b><small>Review the generated plan before marking this workflow approved.</small></div><div className="approval-actions"><button className="secondary-btn" onClick={()=>approval(false)}>Reject</button><button className="primary-btn" onClick={()=>approval(true)}><CheckCircle2 size={15}/> Approve</button></div></div>}
                  {active.status !== 'awaiting_approval' && <button className="secondary-btn retry-btn" onClick={retry} disabled={loading}><RefreshCw size={14}/> Retry workflow</button>}
                </>}
              </div>
            </div>
            <div id="history" className="history-side"><div className="section-heading"><div><div className="section-kicker">RECENT ACTIVITY</div><h2>Run history</h2></div></div><div className="panel history-list">{runs.length===0 ? <div className="history-empty">Your recent workflows will appear here.</div> : runs.slice().reverse().map(r=><button className={`history-item ${active?.run_id===r.run_id?'active-history':''}`} key={r.run_id} onClick={()=>setActive(r)}><div className="history-symbol"><Layers3 size={16}/></div><div className="history-text"><b>{r.objective}</b><small>#{r.run_id} · {r.status.replace('_',' ')}</small></div><span className="history-arrow">↗</span></button>)}</div></div>
          </section>
          <footer><span>AGENTOS <b>v1.0.0</b></span><span>Built for transparent, human-supervised automation.</span><span><CircleHelp size={13}/> Local prototype</span></footer>
        </div>
      </main>
    </div>
  );
}
export default App;