import Dexie from 'dexie'

export const db = new Dexie('project14')

db.version(1).stores({
  challenge: 'id, status, startDate, endDate',
  missions: 'id, challengeId, dayNumber, date, status',
  tasks: 'id, missionId, status, priority',
  focusSessions: 'id, challengeId, category, status, startedAt',
  speakingSessions: 'id, challengeId, date, createdAt',
  movementSessions: 'id, challengeId, date, createdAt',
  milestones: 'id, challengeId, status, dueDate',
  developmentLogs: 'id, milestoneId, date, category',
  evidence: 'id, challengeId, type, category, date',
  evidenceFiles: 'id',
  dailyReviews: 'id, challengeId, date',
  timerState: 'id, status, startedAt',
  settings: 'id',
})
