import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, cancelWorkout, backupProgram, workoutExercises, newWorkout, parseBackup, type SetEntry, type Workout } from './db'
import { program } from './program'
import { ProgramEditor } from './ProgramEditor'
import './App.css'
const days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт']
export default function App() {
 const workouts = useLiveQuery(() => db.workouts.orderBy('date').reverse().toArray())
 const savedProgram = useLiveQuery(async () => (await db.settings.get('program'))?.days ?? program)
 const plans = savedProgram ?? program
 const [tab, setTab] = useState('workout')
 const [day, setDay] = useState((new Date().getDay() + 6) % 7)
 const [introductory, setIntroductory] = useState(false)
 const [restSeconds, setRestSeconds] = useState(90)
 const [error, setError] = useState('')
 const [notice, setNotice] = useState('')
 const [end, setEnd] = useState<number | null>(null)
 const [now, setNow] = useState(Date.now())
 const active = workouts?.find(w => !w.completedAt)
 useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 500); return () => clearInterval(t) }, [])
 const remaining = end ? Math.max(0, Math.ceil((end - now) / 1000)) : 0
 async function run(action: () => Promise<unknown>) { try { setError(''); await action() } catch (e) { setError(e instanceof Error ? e.message : 'Не вдалося зберегти дані. Спробуйте ще раз.') } }
 function cancel(w: Workout) {
  if (!window.confirm('Скасувати тренування «' + w.title + '»? Усі підходи та нотатки цього тренування буде видалено.')) return
  void run(async () => {
   if (await cancelWorkout(w.id)) {
    setEnd(null)
    setDay(w.day ?? 0)
    setNotice('')
   }
  })
 }
 async function start() { await run(async () => { await db.workouts.add(newWorkout(day, introductory, plans)); await navigator.storage?.persist?.().catch(() => false) }) }
 async function change(w: Workout, ei: number, si: number, patch: Partial<SetEntry>) {
  await run(() => db.transaction('rw', db.workouts, async () => { const current = await db.workouts.get(w.id); if (!current) throw new Error('Тренування не знайдено'); current.sets[ei][si] = { ...current.sets[ei][si], ...patch }; await db.workouts.put(current) }))
  if (patch.done) { setNow(Date.now()); setEnd(Date.now() + restSeconds * 1000) }
 }
 async function backup() { await run(async () => { const rows = await db.workouts.toArray(); const url = URL.createObjectURL(new Blob([JSON.stringify({ version: 2, program: (await db.settings.get('program'))?.days ?? program, exportedAt: new Date().toISOString(), workouts: rows }, null, 2)], { type: 'application/json' })); const a = document.createElement('a'); a.href = url; a.download = `my-gym-${new Date().toISOString().slice(0,10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); setNotice('Резервну копію завантажено.') }) }
 async function restore(file?: File) { if (!file) return; if (!window.confirm('Імпортувати копію? Збережена програма буде замінена програмою з копії, якщо вона є. Історія тренувань залишиться.')) return; await run(async () => { const text = await file.text(); const rows = parseBackup(text); const importedProgram = backupProgram(text); await db.transaction('rw', db.workouts, db.settings, async () => { for (const row of rows) { if (!(await db.workouts.get(row.id))) await db.workouts.add(row) } if (importedProgram) await db.settings.put({id:'program',days:importedProgram}) }); setNotice('Копію імпортовано. Наявні тренування збережено.') }) }
 const selected = plans[day]
 const total = active?.sets.flat().length ?? 17
 const completed = active?.sets.flat().filter(s => s.done).length ?? 0
 return <main><header><a className="brand" href={import.meta.env.BASE_URL}>my gym<span>●</span></a><span className="private">Твій особистий простір</span></header>
 <nav aria-label="Основна навігація">{[['workout','Тренування'],['program','Програма'],['history','Історія'],['data','Мої дані']].map(([id,label]) => <button key={id} className={tab===id?'selected':''} onClick={()=>setTab(id)}>{label}</button>)}</nav>
 {error && <p role="alert" className="error">{error}</p>}{notice && <p role="status" className="notice">{notice}</p>}
 {tab==='workout' && <><div className="eyebrow">КРОК ЗА КРОКОМ</div><h1>Час для себе.</h1><p className="subtitle">Твоя програма. Твій темп.</p><div className="week">{days.map((d,i)=><button key={d} disabled={Boolean(active)} aria-pressed={(active ? (active.day ?? 0) : day)===i} className={(active ? (active.day ?? 0) : day)===i?'selected':''} onClick={()=>setDay(i)}>{d}</button>)}</div><p className="schedule">Пн–Пт · зал &nbsp; / &nbsp; Сб · відпочинок &nbsp; / &nbsp; Нд · бокс</p>
 {active ? <><section className="hero"><div className="eyebrow">ТРЕНУВАННЯ В ПРОЦЕСІ · {program[active.day ?? 0].day}</div><h2>{active.title}</h2><p>{completed} із {total} підходів виконано</p><progress value={completed} max={total}/><button className="warmup" aria-pressed={active.warmupDone ?? false} onClick={()=>void run(()=>db.workouts.update(active.id,{warmupDone:!active.warmupDone}))}>{active.warmupDone ? '✓ ' : ''}Ходьба · 10 хв</button><label className="rest-setting">Відпочинок<select value={restSeconds} onChange={e=>setRestSeconds(Number(e.target.value))}>{[60,90,120,150].map(n=><option key={n} value={n}>{n} сек</option>)}</select></label><button className="cancel-workout" onClick={()=>cancel(active)}>Скасувати тренування</button></section>
 <div className="section-title"><h2>Програма тренування</h2><span>{workoutExercises(active).length} вправ</span></div>{workoutExercises(active).map((e,ei)=><section className="exercise" key={e.name}><div className="exercise-heading"><span className="number">{String(ei+1).padStart(2,'0')}</span><div><h3>{e.name}</h3><p>{active.sets[ei].length} підходи · {e.reps} повторень</p></div></div><div className="set-row labels"><span>Підхід</span><span>Кг</span><span>Повт.</span><span>Готово</span></div>{active.sets[ei].map((s,si)=><div className="set-row" key={si}><span>{si+1}</span><input aria-label={`${e.name}, підхід ${si+1}, вага`} type="number" min="0" step="0.5" inputMode="decimal" value={s.weight} onChange={ev=>void change(active,ei,si,{weight:ev.target.value})}/><input aria-label={`${e.name}, підхід ${si+1}, повторення`} type="number" min="0" step="1" inputMode="numeric" value={s.reps} onChange={ev=>void change(active,ei,si,{reps:ev.target.value})}/><button aria-label={`${e.name}, підхід ${si+1}, виконано`} aria-pressed={s.done} className={s.done?'done':'check'} onClick={()=>void change(active,ei,si,{done:!s.done})}>{s.done?'✓':'○'}</button></div>)}<button className="add-set" onClick={()=>void run(()=>db.transaction('rw',db.workouts,async()=>{ const current=await db.workouts.get(active.id); if(!current) throw new Error('Тренування не знайдено'); current.sets[ei].push({weight:'',reps:'',done:false}); await db.workouts.put(current) }))}>+ Додати підхід</button></section>)}
 <section className="exercise"><label htmlFor="notes">Самопочуття / дискомфорт у попереку</label><textarea id="notes" value={active.discomfort} placeholder="За бажанням" onChange={e=>void run(()=>db.workouts.update(active.id,{discomfort:e.target.value}))}/><button className="primary" onClick={()=>void run(async()=>{ await db.workouts.update(active.id,{completedAt:new Date().toISOString()}); setEnd(null); setTab('history') })}>Завершити тренування ({completed}/{total})</button></section></> : selected ? <><section className="hero"><div className="eyebrow">{selected.day} · V3.1</div><h2>{selected.title}</h2><p>{selected.exercises.length} вправ · {introductory ? selected.exercises.length * 2 : selected.exercises.reduce((n,e)=>n+e.count,0)} підходів · 60 хв</p><p>10 хв ходьби + 50 хв силових вправ</p><label className="intro"><input type="checkbox" checked={introductory} onChange={e=>setIntroductory(e.target.checked)}/> Початкові 1–2 тижні: по 2 підходи</label><button className="primary" disabled={!workouts || !savedProgram} onClick={()=>void start()}>Почати тренування</button></section><section className="exercise"><h2>Програма дня</h2>{selected.exercises.map((e,i)=><div className="plan-row" key={e.name}><span>{i+1}. {e.name}</span><strong>{introductory ? 2 : e.count} × {e.reps}</strong></div>)}</section></> : <section className="hero"><h2>{day===5?'Субота · відпочинок':'Неділя · бокс'}</h2><p>Зал — з понеділка до п’ятниці. Обери день, щоб переглянути вправи.</p></section>}
 <details className="exercise"><summary>Режим програми V3.1</summary><p>Базові вправи: відпочинок 90–150 сек. Ізольовані: 60–90 сек. Залишай 2–3 повторення в запасі, без тренувань до відмови.</p><p>Повний обсяг: 85 підходів на тиждень. За твоєю програмою, перші 1–2 тижні — по 2 підходи, далі поступове збільшення залежно від відновлення.</p><p>Bird Dog, Pallof Press, сідничний місток та інтенсивність боксу — за погодженням із фізичним терапевтом.</p><p>Орієнтири з твоєї програми: 2650 ккал · білки 120 г · жири 80 г · вуглеводи 363 г. Сон: 8–9 годин.</p></details></>}
 {tab==='program' && savedProgram && <ProgramEditor initial={savedProgram} onSave={async days=>{await db.settings.put({id:'program',days})}}/>}
 {tab==='history' && <><div className="eyebrow">ТВІЙ РУХ УПЕРЕД</div><h1>Історія.</h1>{workouts?.filter(w=>w.completedAt).length===0 && <section className="hero"><h2>Перший запис попереду</h2><p>Завершені тренування з’являться тут.</p></section>}{workouts?.filter(w=>w.completedAt).map(w=><details className="exercise" key={w.id}><summary>{new Date(w.date).toLocaleDateString('uk-UA')} · {w.title}<p>{w.sets.flat().filter(s=>s.done).length} виконаних підходів</p></summary>{w.sets.map((sets,i)=><p key={i}><strong>{workoutExercises(w)[i].name}</strong><br/>{sets.map(s=>`${s.weight||'—'} кг × ${s.reps||'—'} ${s.done?'✓':''}`).join(' · ')}</p>)}{w.discomfort&&<p>Самопочуття: {w.discomfort}</p>}</details>)}</>}
 {tab==='data' && <><div className="eyebrow">НА ТВОЄМУ ПРИСТРОЇ</div><h1>Мої дані.</h1><section className="exercise"><h2>Збереження після кожної зміни</h2><p>Тренування зберігаються в локальній базі цього браузера. Закриття застосунку не видаляє записи.</p><p>Очищення даних браузера або втрата пристрою можуть видалити базу. Зберігай резервні копії у Файли або iCloud Drive.</p><button className="primary" onClick={()=>void backup()}>Експортувати резервну копію</button><label className="import">Імпортувати JSON<input type="file" accept="application/json,.json" onChange={e=>{void restore(e.target.files?.[0]); e.target.value=''}}/></label><p className="small">Імпорт додає відсутні тренування та відновлює програму з копії. Наявна історія не перезаписується.</p></section></>}
 {end!==null && <aside className="timer" role="status"><div><small>ВІДПОЧИНОК</small><strong>{remaining ? `${Math.floor(remaining/60)}:${String(remaining%60).padStart(2,'0')}`:'Час наступного підходу'}</strong></div><button onClick={()=>setEnd(null)}>Закрити</button></aside>}<footer>MY GYM · ОСОБИСТИЙ ЩОДЕННИК</footer></main>
}
