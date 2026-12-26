import { db } from './db'
import { CHALLENGE, MISSION_TITLES } from '../config/challenge'

export async function ensureSeeded() {
  await db.transaction('rw', db.challenge, db.missions, async () => {
    const existing = await db.challenge.get(CHALLENGE.id)
    if (!existing) {
      await db.challenge.put({
        ...CHALLENGE,
        createdAt: new Date().toISOString(),
      })
    }

    const existingCount = await db.missions.count()
    if (existingCount > 0) return

    const missions = MISSION_TITLES.map(([title, objective], index) => {
    const [year, month, day] = CHALLENGE.startDate.split('-').map(Number)
    const date = new Date(Date.UTC(year, month - 1, day + index))
    const dateString = date.toISOString().slice(0, 10)
      return {
        id: `mission-${index + 1}`,
        challengeId: CHALLENGE.id,
        dayNumber: index + 1,
        date: dateString,
        title,
        objective,
        status: 'Upcoming',
        notes: '',
        completedAt: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    })

    await db.missions.bulkPut(missions)
  })
}
