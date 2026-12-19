import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from './lib/api';

const filters = ['all', 'open', 'investigating', 'resolved'];
const emptyForm = { title: '', service: '', severity: 'medium', owner: '', description: '' };
const relativeTime = (date) => {
  const mins = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000));
  if (mins < 1) return 'just now'; if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60); if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};
const initials = (name = '') => name.trim().split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase() || '—';

function Icon({ name }) {
  const paths = {
    pulse: <><path d="M2 12h4l3-8 5 16 3-8h5" /></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    chevron: <path d="m9 18 6-6-6-6"/>,
    close: <><path d="m18 6-12 12M6 6l12 12"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    alert: <><path d="M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20h15.8a2 2 0 0 0 1.7-2.5L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4m0 4h.01"/></>
  };
  return <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function IncidentForm({ initial, onClose, onSave }) {
  const [form, setForm] = useState(initial || emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const editing = Boolean(initial?._id);
  function change(event) { setForm({ ...form, [event.target.name]: event.target.value }); }
  async function submit(event) {
    event.preventDefault(); setSaving(true); setError('');
    try { await onSave(form, initial?._id); onClose(); }
    catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }
  return <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <section className="dialog" role="dialog" aria-modal="true" aria-labelledby="form-title">
      <div className="dialog-head"><div><span className="eyebrow">INCIDENT MANAGEMENT</span><h2 id="form-title">{editing ? 'Update incident' : 'Create incident'}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close"><Icon name="close"/></button></div>
      <form onSubmit={submit} className="incident-form">
        <label>Incident title<input autoFocus name="title" value={form.title} onChange={change} minLength="4" maxLength="100" placeholder="e.g. Elevated API latency in eu-west-1" required /></label>
        <div className="form-row"><label>Service<input name="service" value={form.service} onChange={change} maxLength="60" placeholder="Payments API" required /></label><label>Severity<select name="severity" value={form.severity} onChange={change}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="critical">Critical</option></select></label></div>
        <label>Incident owner<input name="owner" value={form.owner} onChange={change} maxLength="60" placeholder="Name of responder" /></label>
        <label>Description<textarea name="description" value={form.description} onChange={change} maxLength="1000" rows="4" placeholder="What is happening? Add context for the team." /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="dialog-actions"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Create incident'}</button></div>
      </form>
    </section>
  </div>;
}

function App() {
  const [incidents, setIncidents] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [searchValue, setSearchValue] = useState('');
  const [modal, setModal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    const params = new URLSearchParams();
    if (search.trim()) params.set('q', search.trim());
    try { const result = await api.list(params.toString()); setIncidents(result.data); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, [activeFilter, search]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { const timer = setTimeout(() => setSearch(searchValue), 250); return () => clearTimeout(timer); }, [searchValue]);
  useEffect(() => { if (!toast) return undefined; const timer = setTimeout(() => setToast(''), 2600); return () => clearTimeout(timer); }, [toast]);

  const visibleIncidents = useMemo(() => activeFilter === 'all' ? incidents : incidents.filter((item) => item.status === activeFilter), [incidents, activeFilter]);
  const counts = useMemo(() => ({
    all: incidents.length,
    open: incidents.filter((item) => item.status === 'open').length,
    investigating: incidents.filter((item) => item.status === 'investigating').length,
    resolved: incidents.filter((item) => item.status === 'resolved').length,
    critical: incidents.filter((item) => item.severity === 'critical' && item.status !== 'resolved').length
  }), [incidents]);
  const leadIncident = useMemo(() => {
    const priority = { critical: 0, high: 1, medium: 2, low: 3 };
    return incidents
      .filter((item) => item.status !== 'resolved')
      .sort((a, b) => priority[a.severity] - priority[b.severity])[0];
  }, [incidents]);

  async function saveIncident(form, id) {
    if (id) await api.update(id, form); else await api.create(form);
    setToast(id ? 'Incident updated' : 'Incident created'); await load();
  }
  async function changeStatus(item, status) {
    try { await api.update(item._id, { status }); setToast(status === 'resolved' ? 'Incident resolved' : 'Status updated'); await load(); }
    catch (err) { setError(err.message); }
  }
  async function deleteIncident(item) {
    if (!window.confirm(`Delete “${item.title}”? This cannot be undone.`)) return;
    try { await api.remove(item._id); setToast('Incident deleted'); await load(); }
    catch (err) { setError(err.message); }
  }
  const tabLabel = { all: 'All incidents', open: 'Open', investigating: 'Investigating', resolved: 'Resolved' };

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#top" aria-label="CloudPulse home"><span className="brand-mark"><Icon name="pulse"/></span><span>cloud<span className="brand-light">pulse</span></span></a>
      <div className="workspace"><span className="workspace-icon">N</span><span><strong>Northstar Cloud</strong><small>Workspace</small></span><span className="workspace-chevron">⌄</span></div>
      <p className="nav-label">WORKSPACE</p>
      <nav className="main-nav"><a className="nav-item selected" href="#incidents"><Icon name="grid"/>Incidents<span className="nav-count">{counts.open}</span></a></nav>
      <div className="sidebar-spacer"/>
      <div className="sidebar-note"><div className="severity-key-title">SEVERITY KEY</div><div className="severity-key"><i className="key-dot key-critical"/><strong>Critical</strong><span>Page now</span></div><div className="severity-key"><i className="key-dot key-high"/><strong>High</strong><span>Respond soon</span></div><div className="severity-key"><i className="key-dot key-medium"/><strong>Medium</strong><span>Keep watch</span></div><div className="severity-key"><i className="key-dot key-low"/><strong>Low</strong><span>Informational</span></div></div>
      <div className="profile"><div className="avatar avatar-user">AY</div><div><strong>Atharva Yadav</strong><small>Engineering</small></div><span className="profile-dots">···</span></div>
    </aside>

    <main id="top" className="main-content">
      <header className="topbar"><div className="breadcrumbs"><span className="crumb-workspace">NORTHSTAR CLOUD</span><Icon name="chevron"/> <strong>RESPONSE DESK</strong></div><div className="top-actions"><span className={`live-indicator ${error ? "is-offline" : ""}`}><i/> {loading ? "Syncing records" : error ? "API unavailable" : "API connected"}</span><span className="top-date">{new Intl.DateTimeFormat("en", { weekday: "short", month: "short", day: "numeric" }).format(new Date())}</span><div className="avatar avatar-user small-avatar">AY</div></div></header>
      <div className="content-wrap" id="incidents">
        <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-pip"/> RESPONSE SNAPSHOT</div><h1>Incident control</h1><p className="subtitle">One clear view of service health and response.</p></div><button className="button button-primary create-button" onClick={() => setModal({})}><Icon name="plus"/> New incident</button></div>

        <section className={`signal-panel ${leadIncident ? `signal-${leadIncident.severity}` : 'signal-clear'}`} aria-label="Highest priority incident">
          <div className="signal-art" aria-hidden="true"><span/><span/><span/><span/><span/></div>
          <div className="signal-copy">
            <div className="signal-kicker"><i/> {leadIncident ? 'PRIORITY SIGNAL' : 'ALL SYSTEMS QUIET'}</div>
            <h2>{leadIncident ? leadIncident.title : 'No active incidents'}</h2>
            <p>{leadIncident ? `${leadIncident.service} · ${leadIncident.owner || 'Unassigned'} · Updated ${relativeTime(leadIncident.updatedAt)}` : 'Your services are clear. New incidents will appear here.'}</p>
          </div>
          <div className="signal-side">
            {leadIncident ? <><span className={`signal-severity signal-severity-${leadIncident.severity}`}>{leadIncident.severity} priority</span><span className="signal-status">{leadIncident.status}</span><button className="signal-review" onClick={() => setModal(leadIncident)}>Review incident <span>↗</span></button></> : <span className="signal-clear-mark"><Icon name="check"/> Clear</span>}
          </div>
        </section>

        <section className="metric-grid" aria-label="Incident summary">
          <article className="metric-card"><div className="metric-head"><span>Active incidents</span><span className="metric-symbol symbol-amber"><Icon name="alert"/></span></div><div className="metric-value">{loading ? '—' : counts.open + counts.investigating}<span className="metric-change">{counts.open + counts.investigating ? 'Needs attention' : 'All clear'}</span></div><div className="metric-foot"><span className="metric-dot amber"/>Open or under investigation</div></article>
          <article className="metric-card"><div className="metric-head"><span>Critical incidents</span><span className="metric-symbol symbol-red"><Icon name="alert"/></span></div><div className="metric-value">{loading ? '—' : counts.critical}<span className="metric-change urgent">{counts.critical ? 'Requires response' : 'No critical issues'}</span></div><div className="metric-foot"><span className="metric-dot red"/>Unresolved critical severity</div></article>
          <article className="metric-card"><div className="metric-head"><span>Resolved today</span><span className="metric-symbol symbol-green"><Icon name="check"/></span></div><div className="metric-value">{loading ? '—' : incidents.filter((item) => item.status === 'resolved' && new Date(item.updatedAt).toDateString() === new Date().toDateString()).length}<span className="metric-change positive">+ Staying on top</span></div><div className="metric-foot"><span className="metric-dot green"/>Closed in the last 24 hours</div></article>
        </section>

        <section className="list-panel" aria-label="Incident list">
          <div className="list-heading"><div><h2>Response queue <span className="heading-count">{counts.all}</span></h2><p>Every signal, owner and next step in one place.</p></div><button className="button button-secondary desktop-create" onClick={() => setModal({})}><Icon name="plus"/> Create incident</button></div>
          <div className="list-toolbar"><div className="tabs" role="tablist" aria-label="Filter incidents">{filters.map((filter) => <button key={filter} role="tab" aria-selected={activeFilter === filter} className={`tab ${activeFilter === filter ? 'active' : ''}`} onClick={() => setActiveFilter(filter)}>{tabLabel[filter]}<span>{filter === 'all' ? counts.all : incidents.filter((item) => item.status === filter).length}</span></button>)}</div><label className="search-box"><Icon name="search"/><input value={searchValue} onChange={(event) => setSearchValue(event.target.value)} placeholder="Search incidents…" aria-label="Search incidents"/><kbd>⌘ K</kbd></label></div>
          <div className="table-scroll"><div className="incident-table"><div className="table-header"><span>INCIDENT</span><span>SEVERITY</span><span>STATUS</span><span>OWNER</span><span>LAST UPDATED</span><span/></div>
            {loading ? <div className="table-state"><span className="spinner"/>Loading incidents…</div> : error ? <div className="table-state error-state"><span>{error}</span><button className="button button-secondary" onClick={load}>Try again</button></div> : visibleIncidents.length === 0 ? <div className="empty-state"><span className="empty-icon"><Icon name="check"/></span><h3>{search || activeFilter !== 'all' ? 'No matching incidents' : 'Your workspace is clear'}</h3><p>{search || activeFilter !== 'all' ? 'Try another search or status filter.' : 'When an issue comes up, create an incident to coordinate your response.'}</p>{!search && activeFilter === 'all' && <button className="button button-primary" onClick={() => setModal({})}><Icon name="plus"/> Create first incident</button>}</div> : visibleIncidents.map((item) => <article className="table-row" key={item._id}>
              <div className="incident-cell"><span className={`incident-mark severity-mark-${item.severity}`}><Icon name={item.severity === 'critical' || item.severity === 'high' ? 'alert' : 'pulse'}/></span><div><button className="incident-title" onClick={() => setModal(item)}>{item.title}</button><span className="incident-meta">{item.service}<i/> ID {item._id.slice(-6).toUpperCase()}</span></div></div>
              <div><span className={`severity-pill severity-${item.severity}`}><i/>{item.severity}</span></div>
              <div><select className={`status-select status-${item.status}`} aria-label={`Status for ${item.title}`} value={item.status} onChange={(event) => changeStatus(item, event.target.value)}><option value="open">Open</option><option value="investigating">Investigating</option><option value="resolved">Resolved</option></select></div>
              <div className="owner-cell"><span className="avatar owner-avatar">{initials(item.owner)}</span><span>{item.owner || 'Unassigned'}</span></div>
              <div className="updated-cell"><Icon name="clock"/><span>{relativeTime(item.updatedAt)}</span></div>
              <div className="row-actions"><button aria-label={`Edit ${item.title}`} className="text-action" onClick={() => setModal(item)}>Edit</button><button aria-label={`Delete ${item.title}`} className="text-action delete-action" onClick={() => deleteIncident(item)}>Delete</button></div>
            </article>)}
          </div></div>
          <footer className="list-footer"><span>Showing <strong>{visibleIncidents.length}</strong> of <strong>{counts.all}</strong> records</span><span>Updated just now <span className="footer-live"/></span></footer>
        </section>
        <footer className="app-footer"><span>© 2026 CloudPulse</span><span><i/> Live incident data</span><span>Built for calmer cloud operations</span></footer>
      </div>
    </main>
    {modal && <IncidentForm initial={modal._id ? modal : null} onClose={() => setModal(null)} onSave={saveIncident}/>}
    {toast && <div className="toast" role="status"><span>✓</span>{toast}</div>}
  </div>;
}

export default App;
