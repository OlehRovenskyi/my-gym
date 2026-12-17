import { program, validateProgram, type DayPlan, type Exercise } from './program'
import Dexie, { type EntityTable } from 'dexie'
export type SetEntry = { weight: string; reps: string; done: boolean }
export type Workout = { id: string; date: string; title: string; sets: SetEntry[][]; completedAt?: string; discomfort: string; day?: number; exercises?: Exercise[]; programVersion?: string; warmupDone?: boolean }
export const exercises = [
 { name: 'Жим у Хаммері', count: 3, reps: '10–12' },
 { name: 'Жим гантелей на лавці 30°', count: 3, reps: '10–12' },
 { name: 'Розведення гантелей лежачи', count: 3, reps: '12–15' },
 { name: 'Жим гантелей сидячи з опорою', count: 2, reps: '10–12' },
 { name: 'Махи гантелями в сторони сидячи', count: 3, reps: '12–15' },
 { name: 'Розгинання рук із канатом', count: 3, reps: '12–15' },
]
export const db = new Dexie('my-gym') as Dexie & { workouts: EntityTable<Workout, 'id'>; settings: EntityTable<{id: string; days: DayPlan[]}, 'id'> }
db.version(1).stores({ workouts: 'id, date, completedAt' })
db.version(2).stores({ workouts: 'id, date, completedAt', settings: 'id' })
export function workoutExercises(w: Workout): Exercise[] { return w.exercises ?? exercises }
export function newWorkout(day = 0, introductory = false, plans: DayPlan[] = program): Workout {
 const plan = plans[day]; if (!plan) throw new Error('Оберіть день залу')
 const snapshot = plan.exercises.map(e => ({...e, count: introductory ? 2 : e.count}))
 return { id: crypto.randomUUID(), date: new Date().toISOString(), title: plan.title, day, programVersion: '3.1', exercises: snapshot, sets: snapshot.map(e => Array.from({ length: e.count }, () => ({ weight: '', reps: '', done: false }))), discomfort: '', warmupDone: false }
}
export function parseBackup(text: string): Workout[] {
 const data = JSON.parse(text)
 if (![1, 2].includes(data.version) || !Array.isArray(data.workouts)) throw new Error('Невідомий формат резервної копії')
 const ids = new Set<string>()
 for (const w of data.workouts) {
  if (w?.exercises !== undefined && (!Array.isArray(w.exercises) || w.exercises.length < 1 || w.exercises.length > 30 || w.exercises.some((e: Exercise) => !e || typeof e.name !== 'string' || !e.name || typeof e.reps !== 'string' || !Number.isInteger(e.count) || e.count < 1))) throw new Error('Некоректні вправи в резервній копії')
  if (w?.day !== undefined && (!Number.isInteger(w.day) || w.day < 0 || w.day > 4)) throw new Error('Некоректний день тренування')
  if (w?.warmupDone !== undefined && typeof w.warmupDone !== 'boolean') throw new Error('Некоректна розминка')

  if (!w || typeof w.id !== 'string' || !w.id || ids.has(w.id) || typeof w.date !== 'string' || !Number.isFinite(Date.parse(w.date)) || typeof w.title !== 'string' || typeof w.discomfort !== 'string' || (w.completedAt !== undefined && (typeof w.completedAt !== 'string' || !Number.isFinite(Date.parse(w.completedAt)))) || !Array.isArray(w.sets) || w.sets.length !== workoutExercises(w).length || w.sets.some((sets: SetEntry[], i: number) => !Array.isArray(sets) || sets.length < workoutExercises(w)[i].count || sets.some(s => !s || typeof s.weight !== 'string' || typeof s.reps !== 'string' || typeof s.done !== 'boolean'))) throw new Error('Резервна копія містить некоректні дані')
  ids.add(w.id)
 }
 return data.workouts
}

export function backupProgram(text: string): DayPlan[] | undefined {
 const data = JSON.parse(text)
 return data.program === undefined ? undefined : validateProgram(data.program)
}

export async function cancelWorkout(id: string) {
 return db.transaction('rw', db.workouts, async () => {
  const workout = await db.workouts.get(id)
  if (!workout || workout.completedAt) return false
  await db.workouts.delete(id)
  return true
 })
}
