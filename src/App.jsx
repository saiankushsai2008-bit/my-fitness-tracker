import { useMemo, useState } from 'react'
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, Bike, Check, ChevronDown,
  ChevronLeft, ChevronRight, CircleHelp, Clock3, Dumbbell, Flame, Footprints,
  Heart, LayoutDashboard, MoreHorizontal, Plus, Search, Settings, Sparkles,
  Target, TrendingUp, Trophy, Waves, X, Zap,
} from 'lucide-react'
import { Analytics } from '@vercel/analytics/react'

const initialWorkouts = [
  { name: 'Upper body strength', type: 'Strength training', duration: '45 min', calories: 320, icon: Dumbbell, color: 'lime', time: '8:30 AM' },
  { name: 'Morning run', type: 'Outdoor running', duration: '32 min', calories: 286, icon: Footprints, color: 'violet', time: 'Yesterday' },
  { name: 'Recovery flow', type: 'Yoga & mobility', duration: '25 min', calories: 142, icon: Waves, color: 'orange', time: 'Yesterday' },
]

const weightData = [72.8, 72.6, 72.9, 72.4, 72.5, 72.2, 72.3, 72.0, 72.1, 71.9, 72.0, 71.8]
const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const weeklyActivity = [
  { day: 'M', run: 44, strength: 26 }, { day: 'T', run: 30, strength: 48 },
  { day: 'W', run: 58, strength: 21 }, { day: 'T', run: 35, strength: 42 },
  { day: 'F', run: 50, strength: 29 }, { day: 'S', run: 27, strength: 52 },
  { day: 'S', run: 18, strength: 34 },
]

function BrandMark() {
  return <div className="brand-mark"><Activity size={19} strokeWidth={2.8} /></div>
}

function ProgressRing({ value, size = 148, stroke = 11, color = 'var(--lime)' }) {
  const radius = (size - stroke) / 2
  const circumference = radius * 2 * Math.PI
  const offset = circumference - Math.min(value, 100) / 100 * circumference
  return (
    <svg className="progress-ring" width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-label={`${value}% complete`}>
      <circle className="ring-track" strokeWidth={stroke} fill="transparent" r={radius} cx={size / 2} cy={size / 2} />
      <circle className="ring-value" stroke={color} strokeWidth={stroke} strokeDasharray={`${circumference} ${circumference}`} strokeDashoffset={offset} strokeLinecap="round" fill="transparent" r={radius} cx={size / 2} cy={size / 2} />
    </svg>
  )
}

function WeightChart() {
  const points = weightData.map((value, i) => `${26 + i * 27},${112 - (value - 71.5) * 55}`).join(' ')
  const area = `26,130 ${points} 323,130`
  return (
    <div className="weight-chart">
      <div className="chart-y-labels"><span>74 kg</span><span>73 kg</span><span>72 kg</span><span>71 kg</span></div>
      <svg viewBox="0 0 340 145" preserveAspectRatio="none" role="img" aria-label="Weight trend over the last 12 weeks">
        <defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#c8f169" stopOpacity=".23"/><stop offset="100%" stopColor="#c8f169" stopOpacity="0"/></linearGradient></defs>
        {[20, 55, 90, 125].map(y => <line key={y} x1="22" x2="334" y1={y} y2={y} className="chart-grid" />)}
        <polygon points={area} fill="url(#chartFill)" />
        <polyline points={points} fill="none" stroke="#c8f169" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {weightData.map((value, i) => <circle key={i} cx={26 + i * 27} cy={112 - (value - 71.5) * 55} r={i === weightData.length - 1 ? 4 : 2} fill={i === weightData.length - 1 ? '#c8f169' : '#151a14'} stroke="#c8f169" strokeWidth="2" />)}
      </svg>
      <div className="chart-x-labels"><span>Week 1</span><span>Week 4</span><span>Week 8</span><span>Week 12</span></div>
    </div>
  )
}

function AddWorkoutModal({ onClose, onAdd }) {
  const [name, setName] = useState('')
  const [type, setType] = useState('Strength training')
  const [duration, setDuration] = useState('30')
  const [calories, setCalories] = useState('200')
  const submit = (event) => {
    event.preventDefault()
    if (!name.trim()) return
    onAdd({ name: name.trim(), type, duration: `${duration} min`, calories: Number(calories) || 0, icon: type.includes('Run') ? Footprints : type.includes('Cycling') ? Bike : type.includes('Yoga') ? Waves : Dumbbell, color: 'lime', time: 'Just now' })
  }
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="workout-modal" onSubmit={submit}>
        <div className="modal-heading"><div><span className="eyebrow">MAKE IT COUNT</span><h2>Log a workout</h2></div><button type="button" className="icon-button" onClick={onClose} aria-label="Close"><X size={18}/></button></div>
        <label>Workout name<input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Evening strength" required /></label>
        <label>Workout type<select value={type} onChange={(e) => setType(e.target.value)}><option>Strength training</option><option>Outdoor running</option><option>Cycling</option><option>Yoga & mobility</option><option>Other</option></select></label>
        <div className="form-row"><label>Duration (min)<input type="number" min="1" value={duration} onChange={(e) => setDuration(e.target.value)} /></label><label>Calories burned<input type="number" min="0" value={calories} onChange={(e) => setCalories(e.target.value)} /></label></div>
        <button className="button button-primary modal-submit" type="submit"><Plus size={17}/> Save workout</button>
      </form>
    </div>
  )
}

export default function App() {
  const [workouts, setWorkouts] = useState(initialWorkouts)
  const [steps, setSteps] = useState(8246)
  const [activeNav, setActiveNav] = useState('Overview')
  const [showModal, setShowModal] = useState(false)
  const [notice, setNotice] = useState('')
  const today = new Date()
  const dateLabel = today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
  const workoutCalories = useMemo(() => workouts.reduce((total, workout) => total + workout.calories, 0), [workouts])

  const addWorkout = (workout) => {
    setWorkouts((current) => [workout, ...current])
    setShowModal(false)
    setNotice('Workout added to your activity.')
    window.setTimeout(() => setNotice(''), 2800)
  }

  const navItems = [
    { label: 'Overview', icon: LayoutDashboard }, { label: 'Activity', icon: Activity },
    { label: 'Progress', icon: TrendingUp }, { label: 'Goals', icon: Target },
  ]

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#overview" aria-label="Fitflow home"><BrandMark/><span>fitflow<span className="brand-period">.</span></span></a>
        <div className="profile-switcher"><div className="avatar">A</div><div className="profile-copy"><strong>Alex Morgan</strong><span>Personal workspace</span></div><ChevronDown size={15}/></div>
        <div className="side-label">MENU</div>
        <nav className="main-nav" aria-label="Main navigation">{navItems.map(({ label, icon: Icon }) => <button key={label} onClick={() => { setActiveNav(label); setNotice(label === 'Overview' ? '' : `${label} view is coming soon.`) }} className={`nav-item ${activeNav === label ? 'active' : ''}`}><Icon size={18}/><span>{label}</span>{label === 'Activity' && <span className="nav-count">3</span>}</button>)}</nav>
        <div className="side-label tools-label">YOUR TOOLS</div>
        <button className="nav-item" onClick={() => setNotice('Your training plans are up to date.')}><Dumbbell size={18}/><span>Training plans</span></button>
        <button className="nav-item" onClick={() => setNotice('Your achievements are waiting for you.')}><Trophy size={18}/><span>Achievements</span></button>
        <div className="sidebar-spacer" />
        <div className="coach-card"><div className="coach-spark"><Sparkles size={16}/></div><strong>Need a little push?</strong><p>Your next milestone is closer than you think.</p><button onClick={() => setNotice('You’ve got this, Alex. One workout at a time!')}>Get motivated <ArrowUpRight size={14}/></button><div className="coach-orb"/></div>
        <button className="nav-item bottom-nav" onClick={() => setNotice('Settings will be available soon.')}><Settings size={18}/><span>Settings</span></button>
        <div className="sidebar-footer"><div className="avatar avatar-small">A</div><div><strong>Alex Morgan</strong><span>Free plan</span></div><MoreHorizontal size={19}/></div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar"><div className="breadcrumb"><span>Workspace</span><ChevronRight size={14}/><strong>{activeNav}</strong></div><div className="top-actions"><button className="search-button" onClick={() => setNotice('Search is coming soon.')}><Search size={16}/><span>Search anything</span><kbd>⌘ K</kbd></button><button className="icon-button notification-button" aria-label="Notifications" onClick={() => setNotice('You’re all caught up!')}><Bell size={18}/><i/></button><div className="top-avatar">A</div></div></header>
        <div className="page-wrap">
          <section className="welcome-row"><div><div className="date-label"><span className="date-dot"/>{dateLabel}</div><h1>Good morning, Alex <span className="wave">✳</span></h1><p>Every rep, every step — it all adds up. Let’s make today count.</p></div><div className="welcome-actions"><button className="button button-quiet" onClick={() => setNotice('Your weekly report is ready to view.')}><ChevronLeft size={16}/><span>This week</span><ChevronDown size={14}/></button><button className="button button-primary" onClick={() => setShowModal(true)}><Plus size={17}/> Log workout</button></div></section>

          <section className="hero-card"><div className="hero-copy"><span className="eyebrow"><span className="live-dot"/> YOUR DAILY SNAPSHOT</span><h2>Show up for yourself.<br/><span>That’s where it starts.</span></h2><p>You’re building the kind of consistency that changes everything. Keep your momentum going.</p><div className="hero-meta"><span><Flame size={15}/> 6 day streak</span><span className="meta-divider"/><span><Zap size={15}/> On track today</span></div></div><div className="hero-visual" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit orbit-three"/><div className="visual-core"><Activity size={35} strokeWidth={1.6}/></div><div className="float-chip chip-top"><Flame size={14}/> 420 <small>kcal</small></div><div className="float-chip chip-bottom"><Footprints size={15}/> 8.2k <small>steps</small></div><div className="visual-glow"/></div><div className="hero-index">01 <span>/ 04</span></div></section>

          <section className="section-heading"><div><h2>Your daily activity</h2><p>A little progress is still progress.</p></div><button className="text-button" onClick={() => setActiveNav('Activity')}>View activity <ArrowUpRight size={15}/></button></section>
          <section className="stats-grid" aria-label="Daily activity metrics">
            <article className="stat-card steps-card"><div className="stat-top"><span className="stat-icon lime-icon"><Footprints size={18}/></span><button className="dots-button" aria-label="Steps options" onClick={() => setSteps(0)}><MoreHorizontal size={19}/></button></div><div className="stat-label">Steps</div><div className="stat-value">{steps.toLocaleString()}<span className="stat-unit"> steps</span></div><div className="stat-progress"><div className="mini-track"><span style={{width: `${Math.min(steps / 10000 * 100, 100)}%`}}/></div><div className="stat-foot"><span>Goal: 10,000</span><button className="add-steps" onClick={() => setSteps((n) => n + 500)}><Plus size={13}/> 500</button></div></div><div className="stat-trend positive"><ArrowUpRight size={14}/> 12% <span>vs. yesterday</span></div></article>
            <article className="stat-card calories-card"><div className="stat-top"><span className="stat-icon orange-icon"><Flame size={18}/></span><button className="dots-button" aria-label="Calories info" onClick={() => setNotice('Calories are estimated from your logged activities.')}><MoreHorizontal size={19}/></button></div><div className="stat-label">Calories burned</div><div className="stat-value">{Math.max(420, workoutCalories).toLocaleString()}<span className="stat-unit"> kcal</span></div><div className="stat-progress"><div className="mini-track orange-track"><span style={{width: `${Math.min(Math.max(420, workoutCalories) / 600 * 100, 100)}%`}}/></div><div className="stat-foot"><span>Daily goal: 600 kcal</span><span className="goal-percent">{Math.min(Math.round(Math.max(420, workoutCalories) / 600 * 100), 100)}%</span></div></div><div className="stat-trend positive"><ArrowUpRight size={14}/> 8% <span>vs. yesterday</span></div></article>
            <article className="stat-card workouts-card"><div className="stat-top"><span className="stat-icon violet-icon"><Dumbbell size={18}/></span><button className="dots-button" aria-label="Workout details" onClick={() => setShowModal(true)}><MoreHorizontal size={19}/></button></div><div className="stat-label">Workouts</div><div className="stat-value">{workouts.length}<span className="stat-unit"> sessions</span></div><div className="workout-week"><div className="week-bars">{weekDays.map((day, i) => <div className="week-bar-col" key={day + i}><div className={`week-bar ${i === 3 ? 'today-bar' : ''}`} style={{height: `${[40, 62, 49, 74, 34, 57, 25][i]}%`}}/><span>{day.slice(0, 1)}</span></div>)}</div><span className="week-note"><span className="legend-dot"/> weekly activity</span></div><div className="stat-trend neutral"><Clock3 size={13}/> +1 <span>this week</span></div></article>
            <article className="stat-card heart-card"><div className="stat-top"><span className="stat-icon pink-icon"><Heart size={18}/></span><button className="dots-button" aria-label="Heart rate info" onClick={() => setNotice('Heart rate data syncs with your wearable device.')}><MoreHorizontal size={19}/></button></div><div className="stat-label">Avg. heart rate</div><div className="stat-value">72<span className="stat-unit"> bpm</span></div><div className="heart-chart"><svg viewBox="0 0 220 45" preserveAspectRatio="none" aria-label="Heart rate trend"><path d="M0 26 C10 26 10 24 18 26 S28 30 35 25 S44 15 50 25 S60 30 68 23 S78 20 85 25 S95 34 104 25 S113 15 120 25 S130 28 138 23 S148 18 155 25 S166 34 173 24 S184 18 191 24 S203 29 220 21" fill="none" stroke="#ef91ad" strokeWidth="2"/></svg><div className="heart-labels"><span>Resting</span><span>Normal range</span></div></div><div className="stat-trend positive"><ArrowDownRight size={14}/> 3 bpm <span>vs. last week</span></div></article>
          </section>

          <section className="lower-grid"><article className="panel weight-panel"><div className="panel-heading"><div><span className="eyebrow">YOUR JOURNEY</span><h3>Weight progress</h3></div><button className="period-select" onClick={() => setNotice('Showing your last 12 weeks.')}>12 weeks <ChevronDown size={14}/></button></div><div className="weight-summary"><strong>71.8 <small>kg</small></strong><span className="change-pill"><ArrowDownRight size={14}/> 1.2 kg <small>overall</small></span><span className="weight-caption">You’re moving in the right direction</span></div><WeightChart/><div className="chart-legend"><span><i/> Weight</span><span>Goal: 70 kg</span></div></article>
            <article className="panel activity-panel"><div className="panel-heading"><div><span className="eyebrow">MOVE WITH PURPOSE</span><h3>Weekly activity</h3></div><button className="icon-button panel-more" aria-label="More activity options" onClick={() => setNotice('Weekly activity is looking strong.')}><MoreHorizontal size={19}/></button></div><div className="activity-summary"><strong>4.5 <small>hrs</small></strong><span className="change-pill"><ArrowUpRight size={14}/> 18% <small>this week</small></span></div><div className="activity-chart"><div className="activity-y-labels"><span>60</span><span>40</span><span>20</span><span>0</span></div><div className="activity-bars-area"><div className="activity-gridline grid-one"/><div className="activity-gridline grid-two"/><div className="activity-gridline grid-three"/><div className="activity-gridline grid-four"/>{weeklyActivity.map((item, i) => <div className="activity-column" key={`${item.day}-${i}`}><div className="stacked-bar"><span className="bar-run" style={{height: `${item.run / 60 * 100}%`}}/><span className={`bar-strength ${i === 3 ? 'highlight-bar' : ''}`} style={{height: `${item.strength / 60 * 100}%`}}/></div><span className="activity-day">{item.day}</span></div>)}</div></div><div className="activity-legend"><span><i className="legend-run"/> Cardio</span><span><i className="legend-strength"/> Strength</span><span className="activity-total">Goal: 5 hrs</span></div></article></section>

          <section className="section-heading recent-heading"><div><h2>Recent workouts</h2><p>Look how far you’ve already come.</p></div><button className="text-button" onClick={() => setActiveNav('Activity')}>See all <ArrowUpRight size={15}/></button></section>
          <section className="workout-list">{workouts.slice(0, 3).map((workout, index) => {const Icon = workout.icon; return <article className="workout-row" key={`${workout.name}-${index}`}><div className={`workout-icon ${workout.color}`}><Icon size={18}/></div><div className="workout-name"><strong>{workout.name}</strong><span>{workout.type}</span></div><div className="workout-detail"><Clock3 size={14}/>{workout.duration}</div><div className="workout-detail calorie-detail"><Flame size={14}/>{workout.calories} kcal</div><span className="workout-time">{workout.time}</span><button className="dots-button row-more" aria-label={`Options for ${workout.name}`} onClick={() => setNotice(`${workout.name} · ${workout.duration} · ${workout.calories} kcal`)}><MoreHorizontal size={19}/></button></article>})}</section>
          <footer className="page-footer"><span>Small steps. Strong habits. <span className="footer-heart">♥</span></span><span>FITFLOW © {today.getFullYear()}</span></footer>
        </div>
      </main>
      {notice && <div className="toast" role="status"><span className="toast-check"><Check size={14}/></span>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={15}/></button></div>}
      {showModal && <AddWorkoutModal onClose={() => setShowModal(false)} onAdd={addWorkout}/>}
      <Analytics />
    </div>
  )
}
