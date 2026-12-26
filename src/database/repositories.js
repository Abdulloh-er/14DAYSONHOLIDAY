import { db } from './db'

async function assertChallengeActive() {
  const challenge = await db.challenge.toCollection().first()
  if (challenge?.status === 'Archived') throw new Error('The challenge is archived. New activity entry is disabled.')
}

export const repositories = {
  challenge: {
    get: () => db.challenge.toCollection().first(),
  },
  missions: {
    list: () => db.missions.orderBy('dayNumber').toArray(),
    get: (id) => db.missions.get(id),
    update: async (id, changes) => {
      await assertChallengeActive()
      return db.missions.update(id, { ...changes, updatedAt: new Date().toISOString() })
    },
  },
  tasks: {
    listByMission: (missionId) => db.tasks.where('missionId').equals(missionId).toArray(),
    put: async (task) => {
      await assertChallengeActive()
      return db.tasks.put(task)
    },
  },
  focus: {
    list: () => db.focusSessions.orderBy('startedAt').reverse().toArray(),
    put: async (session) => {
      await assertChallengeActive()
      return db.focusSessions.put(session)
    },
  },
  speaking: {
    list: () => db.speakingSessions.orderBy('createdAt').reverse().toArray(),
    put: async (session) => {
      await assertChallengeActive()
      return db.speakingSessions.put(session)
    },
  },
  movement: {
    list: () => db.movementSessions.orderBy('date').reverse().toArray(),
    put: async (session) => {
      await assertChallengeActive()
      return db.movementSessions.put(session)
    },
  },
  milestones: {
    list: () => db.milestones.orderBy('createdAt').reverse().toArray(),
    put: async (item) => {
      await assertChallengeActive()
      return db.milestones.put(item)
    },
  },
  logs: {
    list: () => db.developmentLogs.orderBy('date').reverse().toArray(),
    put: async (item) => {
      await assertChallengeActive()
      return db.developmentLogs.put(item)
    },
  },
  evidence: {
    list: () => db.evidence.orderBy('date').reverse().toArray(),
    put: async (item) => {
      await assertChallengeActive()
      return db.evidence.put(item)
    },
    delete: async (id) => {
      await assertChallengeActive()
      return db.evidence.delete(id)
    },
  },
  reviews: {
    list: () => db.dailyReviews.orderBy('date').reverse().toArray(),
    put: async (item) => {
      await assertChallengeActive()
      return db.dailyReviews.put(item)
    },
  },
}
