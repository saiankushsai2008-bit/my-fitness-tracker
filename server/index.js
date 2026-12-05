import express from 'express'
import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const dataDir = join(here, 'data')
const dataPath = join(dataDir, 'fitness.json')
const tempPath = `${dataPath}.tmp`
const port = Number(process.env.PORT) || 3001

mkdirSync(dataDir, { recursive: true })
if (!existsSync(dataPath)) {
  writeFileSync(dataPath, JSON.stringify({ profile: { name: 'Your name' }, days: {} }, null, 2))
}

function readStore() {
  try {
    const store = JSON.parse(readFileSync(dataPath, 'utf8'))
    if (!store.profile || !store.days) throw new Error('Invalid data file')
    return store
  } catch (error) {
    console.error('Could not read fitness data:', error)
    throw new Error('Fitness data could not be read.')
  }
}

function saveStore(store) {
  writeFileSync(tempPath, JSON.stringify(store, null, 2), { mode: 0o600 })
  renameSync(tempPath, dataPath)
}

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

function currentDay(store) {
  const key = todayKey()
  if (!store.days[key]) store.days[key] = { steps: 0, workouts: [] }
  return store.days[key]
}

function dashboard(store) {
  const day = currentDay(store)
  return {
    date: todayKey(),
    profile: store.profile,
    stats: {
      steps: day.steps,
      stepGoal: 10000,
      calories: day.workouts.reduce((sum, workout) => sum + workout.calories, 0),
      workoutCount: day.workouts.length,
    },
    workouts: [...day.workouts].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  }
}

const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '16kb' }))

app.get('/api/health', (_req, res) => res.json({ ok: true }))

app.get('/api/dashboard', (_req, res, next) => {
  try {
    const store = readStore()
    const result = dashboard(store)
    saveStore(store)
    res.json(result)
  } catch (error) { next(error) }
})

app.put('/api/profile', (req, res, next) => {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : ''
    if (!name || name.length > 50) return res.status(400).json({ error: 'Name must be between 1 and 50 characters.' })
    const store = readStore()
    store.profile = { ...store.profile, name }
    saveStore(store)
    res.json({ profile: store.profile })
  } catch (error) { next(error) }
})

app.patch('/api/steps', (req, res, next) => {
  try {
    const steps = req.body?.steps
    if (!Number.isInteger(steps) || steps < 0 || steps > 200000) {
      return res.status(400).json({ error: 'Steps must be a whole number from 0 to 200,000.' })
    }
    const store = readStore()
    currentDay(store).steps = steps
    saveStore(store)
    res.json({ stats: dashboard(store).stats })
  } catch (error) { next(error) }
})

app.post('/api/workouts', (req, res, next) => {
  try {
    const { name, type, duration, calories } = req.body ?? {}
    if (typeof name !== 'string' || !name.trim() || name.trim().length > 80) {
      return res.status(400).json({ error: 'Workout name must be between 1 and 80 characters.' })
    }
    if (typeof type !== 'string' || !['Strength training', 'Outdoor running', 'Cycling', 'Yoga & mobility', 'Other'].includes(type)) {
      return res.status(400).json({ error: 'Choose a valid workout type.' })
    }
    if (!Number.isInteger(duration) || duration < 1 || duration > 1440) {
      return res.status(400).json({ error: 'Duration must be between 1 and 1,440 minutes.' })
    }
    if (!Number.isInteger(calories) || calories < 0 || calories > 10000) {
      return res.status(400).json({ error: 'Calories must be between 0 and 10,000.' })
    }
    const workout = {
      id: randomUUID(), name: name.trim(), type, duration, calories,
      createdAt: new Date().toISOString(),
    }
    const store = readStore()
    currentDay(store).workouts.push(workout)
    saveStore(store)
    res.status(201).json({ workout, dashboard: dashboard(store) })
  } catch (error) { next(error) }
})

app.delete('/api/workouts/:id', (req, res, next) => {
  try {
    const store = readStore()
    const day = currentDay(store)
    const index = day.workouts.findIndex((workout) => workout.id === req.params.id)
    if (index < 0) return res.status(404).json({ error: 'Workout not found for today.' })
    day.workouts.splice(index, 1)
    saveStore(store)
    res.json(dashboard(store))
  } catch (error) { next(error) }
})

app.use((error, _req, res, _next) => {
  console.error(error)
  res.status(500).json({ error: error.message || 'Unexpected server error.' })
})

app.listen(port, '127.0.0.1', () => {
  console.log(`Fitflow API listening at http://127.0.0.1:${port}`)
})
