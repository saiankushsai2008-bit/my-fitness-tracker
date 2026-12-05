import { useCallback, useEffect, useState } from 'react'
import { Activity, ArrowUpRight, Check, Clock3, Dumbbell, Flame, Footprints, Pencil, Plus, Save, Trash2, X } from 'lucide-react'

async function request(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`)
  return data
}

function WorkoutForm({ onCancel, onSaved }) {
  const [form, setForm] = useState({ name: '', type: 'Strength training', duration: '30', calories: '200' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }))
  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await request('/api/workouts', { method: 'POST', body: JSON.stringify({ ...form, duration: Number(form.duration), calories: Number(form.calories) }) })
      onSaved()
    } catch (err) { setError(err.message) } finally { setSaving(false) }
  }
  return <form className="backend-form" onSubmit={submit}>
    <label>Workout name<input value={form.name} onChange={update('name')} placeholder="e.g. Evening strength" maxLength="80" required /></label>
    <label>Workout type<select value={form.type} onChange={update('type')}><option>Strength training</option><option>Outdoor running</option><option>Cycling</option><option>Yoga & mobility</option><option>Other</option></select></label>
    <div className="backend-form-row"><label>Duration (minutes)<input type="number" min="1" max="1440" value={form.duration} onChange={update('duration')} required /></label><label>Calories<input type="number" min="0" max="10000" value={form.calories} onChange={update('calories')} required /></label></div>
    {error && <p className="backend-error">{error}</p>}
    <div className="backend-form-actions"><button className="button button-quiet" type="button" onClick={onCancel}>Cancel</button><button className="button button-primary" disabled={saving} type="submit"><Plus size={16}/>{saving ? 'Saving…' : 'Save workout'}</button></div>
  </form>
}

export default function BackendApp() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [adding, setAdding] = useState(false)
  const [editingName, setEditingName] = useState(false)
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)

  const refresh = useCallback(async () => {
    setError('')
    try {
      const dashboard = await request('/api/dashboard')
      setData(dashboard)
      setName(dashboard.profile.name)
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }, [])

  useEffect(() => { refresh() }, [refresh])

  const saveName = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      await request('/api/profile', { method: 'PUT', body: JSON.stringify({ name }) })
      setEditingName(false)
      setNotice('Profile name saved.')
      await refresh()
    } catch (err) { setError(err.message) } finally { setSaving(false) }
  }

  const updateSteps = async (nextSteps) => {
    try {
      const result = await request('/api/steps', { method: 'PATCH', body: JSON.stringify({ steps: nextSteps }) })
      setData((current) => ({ ...current, stats: result.stats }))
      setNotice('Step count saved.')
    } catch (err) { setError(err.message) }
  }

  const deleteWorkout = async (id) => {
    try { setData(await request(`/api/workouts/${id}`, { method: 'DELETE' })); setNotice('Workout deleted.') }
    catch (err) { setError(err.message) }
  }

  if (loading) return <div className="backend-screen"><div className="backend-loading"><Activity size={25}/><p>Connecting to your fitness tracker…</p></div></div>

  if (!data) return <div className="backend-screen"><div className="backend-connect"><div className="backend-brand"><Activity size={19}/> fitflow<span>.</span></div><h1>Can’t reach your tracker</h1><p>{error || 'The API did not respond.'}</p><p className="backend-hint">From the project folder, run <code>npm install</code>, then <code>npm run dev</code>.</p><button className="button button-primary" onClick={refresh}>Try again</button></div></div>

  const firstName = data.profile.name === 'Your name' ? 'there' : data.profile.name.split(' ')[0]
  const dateLabel = new Date(`${data.date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
  const stepPercent = Math.min(100, Math.round(data.stats.steps / data.stats.stepGoal * 100))

  return <div className="backend-screen">
    <header className="backend-topbar"><a className="backend-brand" href="#home"><span className="backend-brand-icon"><Activity size={18}/></span>fitflow<span>.</span></a><div className="backend-top-right"><span className="backend-connected"><i/> Saved to your tracker</span><button className="backend-profile-button" onClick={() => { setEditingName(true); setName(data.profile.name) }} aria-label="Edit profile name">{data.profile.name.slice(0, 1).toUpperCase()}<Pencil size={12}/></button></div></header>
    <main className="backend-main" id="home">
      <div className="backend-greeting"><div><span className="backend-date"><i/>{dateLabel}</span><h1>Good morning, {firstName} <span>✳</span></h1><p>Your activity is saved by your backend and will still be here after a refresh.</p></div><button className="button button-primary" onClick={() => setAdding((value) => !value)}><Plus size={17}/>{adding ? 'Close form' : 'Log workout'}</button></div>
      {error && <div className="backend-banner" role="alert">{error}<button onClick={() => setError('')} aria-label="Dismiss"><X size={15}/></button></div>}
      {notice && <div className="backend-notice" role="status"><Check size={15}/>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={14}/></button></div>}
      {editingName && <form className="backend-name-editor" onSubmit={saveName}><label htmlFor="profile-name">Your profile name</label><input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} maxLength="50" autoFocus required/><button className="button button-primary" disabled={saving}><Save size={15}/>{saving ? 'Saving…' : 'Save name'}</button><button className="icon-button" type="button" aria-label="Cancel editing" onClick={() => setEditingName(false)}><X size={17}/></button></form>}
      {adding && <section className="backend-panel backend-add-panel"><div className="backend-panel-heading"><div><span className="backend-eyebrow">MAKE IT COUNT</span><h2>Log a workout</h2></div><button className="icon-button" onClick={() => setAdding(false)} aria-label="Close workout form"><X size={17}/></button></div><WorkoutForm onCancel={() => setAdding(false)} onSaved={async () => { setAdding(false); setNotice('Workout saved to your tracker.'); await refresh() }}/></section>}
      <section className="backend-hero"><div><span className="backend-eyebrow"><i/> YOUR DAILY SNAPSHOT</span><h2>Show up for yourself.<br/><span>That’s where it starts.</span></h2><p>Small steps, real progress. Keep your momentum going.</p></div><div className="backend-hero-orb"><Activity size={36}/></div></section>
      <div className="backend-section-title"><div><h2>Your daily activity</h2><p>Today's numbers, saved for you.</p></div><button className="backend-refresh" onClick={refresh}>Refresh data <ArrowUpRight size={14}/></button></div>
      <section className="backend-stats">
        <article className="backend-stat"><div className="backend-stat-icon lime-icon"><Footprints size={18}/></div><span className="backend-stat-label">Steps</span><strong>{data.stats.steps.toLocaleString()} <small>steps</small></strong><div className="backend-progress"><i style={{ width: `${stepPercent}%` }}/></div><div className="backend-stat-foot"><span>{stepPercent}% of {data.stats.stepGoal.toLocaleString()}</span><button onClick={() => updateSteps(Math.min(200000, data.stats.steps + 500))}><Plus size={13}/>500</button></div></article>
        <article className="backend-stat"><div className="backend-stat-icon orange-icon"><Flame size={18}/></div><span className="backend-stat-label">Calories burned</span><strong>{data.stats.calories.toLocaleString()} <small>kcal</small></strong><p className="backend-stat-note">From workouts logged today</p></article>
        <article className="backend-stat"><div className="backend-stat-icon violet-icon"><Dumbbell size={18}/></div><span className="backend-stat-label">Workouts</span><strong>{data.stats.workoutCount} <small>sessions</small></strong><p className="backend-stat-note">Logged today</p></article>
      </section>
      <section className="backend-panel backend-workouts"><div className="backend-panel-heading"><div><span className="backend-eyebrow">YOUR ACTIVITY</span><h2>Today’s workouts</h2></div><span className="backend-count">{data.workouts.length}</span></div>
        {data.workouts.length === 0 ? <div className="backend-empty"><div><Dumbbell size={19}/></div><strong>No workouts logged today</strong><span>When you add a workout, it will appear here and stay saved.</span><button className="button button-quiet" onClick={() => setAdding(true)}><Plus size={15}/> Add your first workout</button></div> : <div className="backend-workout-list">{data.workouts.map((workout) => <article className="backend-workout-row" key={workout.id}><div className="backend-workout-icon"><Dumbbell size={17}/></div><div className="backend-workout-name"><strong>{workout.name}</strong><span>{workout.type} · {new Date(workout.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span></div><div className="backend-workout-detail"><Clock3 size={14}/>{workout.duration} min</div><div className="backend-workout-detail"><Flame size={14}/>{workout.calories} kcal</div><button className="backend-delete" aria-label={`Delete ${workout.name}`} onClick={() => deleteWorkout(workout.id)}><Trash2 size={16}/></button></article>)}</div>}
      </section>
      <footer className="backend-footer"><span>Small steps. Strong habits. <span>♥</span></span><span>FITFLOW · PERSONAL TRACKER</span></footer>
    </main>
  </div>
}
