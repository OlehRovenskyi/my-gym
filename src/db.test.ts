import 'fake-indexeddb/auto'
import { afterEach, expect, test } from 'vitest'
import { db, cancelWorkout, newWorkout, parseBackup } from './db'
afterEach(async () => { await db.workouts.clear() })
test('sets and notes survive database close and reopen', async () => {
 const w = newWorkout(); w.sets[0][0] = { weight: '32.5', reps: '12', done: true }; w.discomfort = 'note';
 await db.workouts.add(w); db.close(); await db.open();
 expect(await db.workouts.get(w.id)).toEqual(w)
})
test('backup round trip preserves complete workouts', () => {
 const w = newWorkout(); w.completedAt = new Date().toISOString();
 expect(parseBackup(JSON.stringify({ version: 1, workouts: [w] }))).toEqual([w])
})
test('malformed backup cannot enter the database', () => {
 expect(() => parseBackup('{')).toThrow()
 expect(() => parseBackup(JSON.stringify({version: 1, workouts: [{id: 'x'}]}))).toThrow()
 const w = newWorkout(); expect(() => parseBackup(JSON.stringify({version: 1, workouts: [w,w]}))).toThrow()
})

test('extra sets survive storage and backup restore', async () => {
 const w = newWorkout(); w.sets[0].push({weight:'40',reps:'10',done:true});
 await db.workouts.put(w); db.close(); await db.open();
 const stored = await db.workouts.get(w.id);
 expect(stored?.sets[0]).toHaveLength(4);
 expect(parseBackup(JSON.stringify({version:1,workouts:[stored]}))[0].sets[0][3]).toEqual({weight:'40',reps:'10',done:true});
})

test('V3.1 covers five days and 85 sets', async () => {
 const {program}=await import('./program')
 expect(program).toHaveLength(5)
 expect(program.map(p=>p.exercises.length)).toEqual([6,6,6,6,6])
 expect(program.reduce((sum,p)=>sum+p.exercises.reduce((n,e)=>n+e.count,0),0)).toBe(85)
 for(let day=0;day<5;day++) {
  const w=newWorkout(day)
  expect(w.title).toBe(program[day].title)
  expect(parseBackup(JSON.stringify({version:2,workouts:[w]}))).toEqual([w])
  expect(newWorkout(day,true).sets.flat()).toHaveLength(12)
 }
})
test('legacy Monday backups retain original names and extra sets', async () => {
 const {exercises,workoutExercises}=await import('./db')
 const legacy={id:'legacy',date:new Date().toISOString(),title:'Груди + плечі',discomfort:'',sets:exercises.map(e=>Array.from({length:e.count},()=>({weight:'20',reps:'12',done:true})))}
 legacy.sets[0].push({weight:'25',reps:'10',done:true})
 const restored=parseBackup(JSON.stringify({version:1,workouts:[legacy]}))[0]
 expect(restored).toEqual(legacy)
 expect(workoutExercises(restored)[0].name).toBe('Жим у Хаммері')
})
test('custom plans persist without changing previous workout snapshots', async () => {
 const {program}=await import('./program')
 const {backupProgram}=await import('./db')
 const custom=structuredClone(program)
 custom[1].exercises=[{name:'Моя вправа',count:4,reps:'8–10'}]
 const workout=newWorkout(1,false,custom)
 custom[1].exercises[0].name='Змінена вправа'
 expect(workout.exercises?.[0].name).toBe('Моя вправа')
 await db.settings.put({id:'program',days:custom}); db.close(); await db.open()
 expect((await db.settings.get('program'))?.days).toEqual(custom)
 const text=JSON.stringify({version:2,program:custom,workouts:[workout]})
 expect(parseBackup(text)[0]).toEqual(workout)
 expect(backupProgram(text)).toEqual(custom)
 expect(()=>backupProgram(JSON.stringify({program:[]}))).toThrow()
 await db.settings.clear()
})

test('cancellation removes only the selected unfinished session and protects completed history', async () => {
 const draft = newWorkout(3)
 draft.sets[0][0].done = true
 const finished = {...newWorkout(2), completedAt: new Date().toISOString()}
 await db.workouts.bulkAdd([draft, finished])
 expect(await cancelWorkout(draft.id)).toBe(true)
 expect(await cancelWorkout(finished.id)).toBe(false)
 expect(await db.workouts.toArray()).toEqual([finished])
})
