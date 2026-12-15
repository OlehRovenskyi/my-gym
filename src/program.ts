export type Exercise = { name: string; count: number; reps: string }
export type DayPlan = { day: string; title: string; exercises: Exercise[] }
export const program: DayPlan[] = [
  {
    "day": "Понеділок",
    "title": "Груди, плечі, трицепс",
    "exercises": [
      {
        "name": "Жим у Хаммері на середину грудей",
        "count": 3,
        "reps": "10–12"
      },
      {
        "name": "Жим гантелей на лавці 30°",
        "count": 3,
        "reps": "10–12"
      },
      {
        "name": "Розведення гантелей лежачи",
        "count": 3,
        "reps": "12–15"
      },
      {
        "name": "Жим гантелей сидячи з опорою спини",
        "count": 2,
        "reps": "10–12"
      },
      {
        "name": "Махи гантелями в сторони сидячи",
        "count": 3,
        "reps": "12–15"
      },
      {
        "name": "Розгинання рук із канатом",
        "count": 3,
        "reps": "12–15"
      }
    ]
  },
  {
    "day": "Вівторок",
    "title": "Ноги · квадрицепс",
    "exercises": [
      {
        "name": "Жим ногами в стакані",
        "count": 3,
        "reps": "12–15"
      },
      {
        "name": "Згинання ніг лежачи",
        "count": 3,
        "reps": "12–15"
      },
      {
        "name": "Розгинання ніг у тренажері",
        "count": 3,
        "reps": "12–15"
      },
      {
        "name": "Зведення ніг у тренажері",
        "count": 3,
        "reps": "15"
      },
      {
        "name": "Підйом на носки сидячи",
        "count": 3,
        "reps": "15–20"
      },
      {
        "name": "Bird Dog",
        "count": 2,
        "reps": "8 на сторону"
      }
    ]
  },
  {
    "day": "Середа",
    "title": "Спина, біцепс",
    "exercises": [
      {
        "name": "Вертикальна тяга широким хватом",
        "count": 3,
        "reps": "12"
      },
      {
        "name": "Горизонтальна тяга в Хаммері з упором грудьми",
        "count": 3,
        "reps": "12"
      },
      {
        "name": "Тяга гантелей лежачи животом на лавці 30°",
        "count": 2,
        "reps": "12"
      },
      {
        "name": "Розведення гантелей лежачи животом на похилій лавці",
        "count": 3,
        "reps": "12–15"
      },
      {
        "name": "Згинання рук у біцепс-машині",
        "count": 3,
        "reps": "12"
      },
      {
        "name": "Молотки з гантелями сидячи",
        "count": 3,
        "reps": "12"
      }
    ]
  },
  {
    "day": "Четвер",
    "title": "Ноги · задня поверхня стегна та сідниці",
    "exercises": [
      {
        "name": "Жим ногами в стакані",
        "count": 3,
        "reps": "12–15"
      },
      {
        "name": "Згинання ніг лежачи",
        "count": 3,
        "reps": "12–15"
      },
      {
        "name": "Сідничний місток без додаткової ваги",
        "count": 3,
        "reps": "12–15"
      },
      {
        "name": "Розведення ніг у тренажері",
        "count": 3,
        "reps": "15"
      },
      {
        "name": "Підйом на носки сидячи",
        "count": 3,
        "reps": "15–20"
      },
      {
        "name": "Pallof Press",
        "count": 2,
        "reps": "10 на сторону"
      }
    ]
  },
  {
    "day": "П’ятниця",
    "title": "Груди, спина, плечі, руки",
    "exercises": [
      {
        "name": "Жим у Хаммері на верх грудей",
        "count": 3,
        "reps": "12"
      },
      {
        "name": "Вертикальна тяга вузьким хватом",
        "count": 3,
        "reps": "12"
      },
      {
        "name": "Горизонтальна тяга з упором грудьми",
        "count": 3,
        "reps": "12"
      },
      {
        "name": "Махи в дельта-машині",
        "count": 3,
        "reps": "12–15"
      },
      {
        "name": "Згинання рук на лавці Скотта",
        "count": 2,
        "reps": "12"
      },
      {
        "name": "Розгинання рук із W-рукояткою",
        "count": 3,
        "reps": "12–15"
      }
    ]
  }
]

export function validateProgram(value: unknown): DayPlan[] {
 if (!Array.isArray(value) || value.length !== 5) throw new Error('Програма має містити 5 днів залу')
 for (const d of value) {
  if (!d || typeof d.day !== 'string' || !d.day.trim() || typeof d.title !== 'string' || !d.title.trim() || !Array.isArray(d.exercises) || d.exercises.length < 1 || d.exercises.length > 30) throw new Error('Заповни назву дня та додай від 1 до 30 вправ')
  for (const e of d.exercises) if (!e || typeof e.name !== 'string' || !e.name.trim() || typeof e.reps !== 'string' || !e.reps.trim() || !Number.isInteger(e.count) || e.count < 1 || e.count > 30) throw new Error('Заповни вправи та повторення; кількість підходів — від 1 до 30')
 }
 return value
}
