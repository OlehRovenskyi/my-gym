import Dexie, { type EntityTable } from 'dexie'
export type SetEntry = { weight: string; reps: string; done: boolean }
export type Workout = { id: string; date: string; title: string; sets: SetEntry[][]; completedAt?: string; discomfort: string }
export const exercises = [
 { name: 'Жим у Хаммері', count: 3, reps: '10–12' },
 { name: 'Жим гантелей на лавці 30°', count: 3, reps: '10–12' },
 { name: 'Розведення гантелей лежачи', count: 3, reps: '12–15' },
 { name: 'Жим гантелей сидячи з опорою', count: 2, reps: '10–12' },
 { name: 'Махи гантелями в сторони сидячи', count: 3, reps: '12–15' },
 { name: 'Розгинання рук із канатом', count: 3, reps: '12–15' },
]
export const db = new Dexie('my-gym') as Dexie & { workouts: EntityTable<Workout, 'id'> }
db.version(1).stores({ workouts: 'id, date, completedAt' })
export function newWorkout(): Workout { return { id: crypto.randomUUID(), date: new Date().toISOString(), title: 'Груди + плечі', sets: exercises.map(e => Array.from({ length: e.count }, () => ({ weight: '', reps: '', done: false }))), discomfort: '' } }
export function parseBackup(text: string): Workout[] {
 const data = JSON.parse(text)
 if (data.version !== 1 || !Array.isArray(data.workouts)) throw new Error('Невідомий формат резервної копії')
 const ids = new Set<string>()
 for (const w of data.workouts) {
  if (!w || typeof w.id !== 'string' || !w.id || ids.has(w.id) || typeof w.date !== 'string' || !Number.isFinite(Date.parse(w.date)) || typeof w.title !== 'string' || typeof w.discomfort !== 'string' || (w.completedAt !== undefined && (typeof w.completedAt !== 'string' || !Number.isFinite(Date.parse(w.completedAt)))) || !Array.isArray(w.sets) || w.sets.length !== exercises.length || w.sets.some((sets: SetEntry[], i: number) => !Array.isArray(sets) || sets.length < exercises[i].count || sets.some(s => !s || typeof s.weight !== 'string' || typeof s.reps !== 'string' || typeof s.done !== 'boolean'))) throw new Error('Резервна копія містить некоректні дані')
  ids.add(w.id)
 }
 return data.workouts
}
