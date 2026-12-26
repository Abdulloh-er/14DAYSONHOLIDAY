import { useEffect, useRef, useState } from 'react'
import { z } from 'zod'
import { db } from '../../database/db'
import { CHALLENGE } from '../../config/challenge'
import { PageHeader, Field } from '../../components/ui/Common'
import { getStoredTheme, setStoredTheme } from '../../services/theme/theme'

const importSchema = z.object({
  challenge: z.array(z.any()).optional(),
  missions: z.array(z.any()).optional(),
  tasks: z.array(z.any()).optional(),
  focusSessions: z.array(z.any()).optional(),
  speakingSessions: z.array(z.any()).optional(),
  movementSessions: z.array(z.any()).optional(),
  milestones: z.array(z.any()).optional(),
  developmentLogs: z.array(z.any()).optional(),
  evidence: z.array(z.any()).optional(),
  dailyReviews: z.array(z.any()).optional(),
  evidenceFiles: z.array(z.any()).optional(),
  timerState: z.array(z.any()).optional(),
  settings: z.array(z.any()).optional(),
})

export default function Settings() {
  const importRef = useRef()
  const [message, setMessage] = useState('')
  const [theme, setTheme] = useState(getStoredTheme())
  const [challengeStatus, setChallengeStatus] = useState('active')

  useEffect(() => {
    db.challenge.get(CHALLENGE.id).then((challenge) => {
      if (challenge) setChallengeStatus(challenge.status)
    })
  }, [])

  function changeTheme(nextTheme) {
    setTheme(nextTheme)
    setStoredTheme(nextTheme)
  }

  async function exportData() {
    const names = ['challenge','missions','tasks','focusSessions','speakingSessions','movementSessions','milestones','developmentLogs','evidence','dailyReviews','timerState','settings']
    const data = { exportedAt: new Date().toISOString(), version: 1 }
    for (const name of names) data[name] = await db.table(name).toArray()
    const files = await db.evidenceFiles.toArray()
    data.evidenceFiles = await Promise.all(files.map(async (file) => {
      const bytes = new Uint8Array(await file.blob.arrayBuffer())
      let binary = ''
      bytes.forEach((byte) => { binary += String.fromCharCode(byte) })
      return { ...file, blob: btoa(binary) }
    }))
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'project-14-export.json'
    anchor.click()
    URL.revokeObjectURL(url)
    setMessage('Local data export created.')
  }

  async function importData(event) {
    event.preventDefault()
    const file = importRef.current?.files?.[0]
    if (!file) return
    try {
      const parsed = importSchema.parse(JSON.parse(await file.text()))
      await db.transaction('rw', db.tables, async () => {
        for (const [name, rows] of Object.entries(parsed)) {
          if (name === 'evidenceFiles') continue
          if (rows?.length) await db.table(name).bulkPut(rows)
        }
        if (parsed.evidenceFiles) {
          for (const fileRecord of parsed.evidenceFiles) {
            const binary = atob(fileRecord.blob)
            const bytes = new Uint8Array(binary.length)
            for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index)
            await db.evidenceFiles.put({ ...fileRecord, blob: new Blob([bytes], { type: fileRecord.type }) })
          }
        }
      })
      setMessage('Import completed. Refresh to verify the restored records.')
    } catch (error) {
      setMessage(`Import rejected: ${error.message}`)
    }
  }

  async function archiveChallenge() {
    if (!(await db.challenge.get(CHALLENGE.id))) return
    await db.challenge.update(CHALLENGE.id, { status: 'Archived', archivedAt: new Date().toISOString() })
    setChallengeStatus('Archived')
    setMessage('Challenge marked archived.')
  }

  return (
    <div className="page">
      <PageHeader eyebrow="Settings" title="Local by design." description="Data stays in this browser. Export a copy before clearing browser storage." />
      <div className="settings-grid">
        <section className="surface-panel">
          <p className="eyebrow">APPEARANCE</p>
          <h2>Theme</h2>
          <Field label="Appearance mode">
            <select value={theme} onChange={(event) => changeTheme(event.target.value)}>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="system">System</option>
            </select>
          </Field>
        </section>
        <section className="surface-panel">
          <p className="eyebrow">CHALLENGE</p>
          <h2>PROJECT 14</h2>
          <p className="detail-objective">December 26, 2026 — January 8, 2027 · Asia/Jakarta</p>
          <p className="status-message">Status: {challengeStatus}</p>
          <button className="secondary-button" onClick={archiveChallenge} disabled={challengeStatus === 'Archived'}>
            {challengeStatus === 'Archived' ? 'Challenge archived' : 'Archive challenge'}
          </button>
        </section>
        <section className="surface-panel">
          <p className="eyebrow">PORTABLE DATA</p>
          <h2>Export and import</h2>
          <div className="button-stack">
            <button className="primary-button" onClick={exportData}>Export JSON</button>
            <form onSubmit={importData}>
              <Field label="Import file"><input ref={importRef} type="file" accept="application/json,.json" /></Field>
              <button className="secondary-button" type="submit">Import JSON</button>
            </form>
          </div>
          {message && <p className="status-message">{message}</p>}
        </section>
      </div>
    </div>
  )
}
