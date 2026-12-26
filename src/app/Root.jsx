import { useEffect, useState } from 'react'
import { Providers } from './providers'
import { ensureSeeded } from '../database/seed'

export default function Root() {
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    ensureSeeded().then(() => setReady(true)).catch((cause) => setError(cause.message))
  }, [])

  if (error) return <main className="boot-error"><h1>Unable to open PROJECT 14</h1><p>{error}</p></main>
  if (!ready) return <main className="boot-state"><span className="brand-mark">14</span><p>Opening local records...</p></main>
  return <Providers />
}
