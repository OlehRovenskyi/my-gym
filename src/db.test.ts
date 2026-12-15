import 'fake-indexeddb/auto'
import { afterEach, expect, test } from 'vitest'
import { db, newWorkout, parseBackup } from './db'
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
