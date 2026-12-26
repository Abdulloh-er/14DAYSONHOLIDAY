export function getRunningElapsedMs(timer, nowMs) {
  if (!timer) return 0
  const startedMs = new Date(timer.startedAt).getTime()
  const pausedMs = Number(timer.pausedDurationMs) || 0
  if (timer.status === 'Paused') {
    const pausedAtMs = Number(timer.pausedAt)
    if (!pausedAtMs) return Math.max(0, nowMs - startedMs - pausedMs)
    return Math.max(0, pausedAtMs - startedMs - pausedMs)
  }
  return Math.max(0, nowMs - startedMs - pausedMs)
}

export function pauseTimer(timer, nowMs) {
  if (!timer || timer.status !== 'Running') return timer
  return { ...timer, status: 'Paused', pausedAt: nowMs }
}

export function resumeTimer(timer, nowMs) {
  if (!timer || timer.status !== 'Paused') return timer
  const pausedAtMs = Number(timer.pausedAt) || nowMs
  return {
    ...timer,
    status: 'Running',
    pausedDurationMs: (Number(timer.pausedDurationMs) || 0) + Math.max(0, nowMs - pausedAtMs),
    pausedAt: null,
  }
}

export function finishTimer(timer, nowMs) {
  if (!timer) return null
  const startedMs = new Date(timer.startedAt).getTime()
  let pausedDurationMs = Number(timer.pausedDurationMs) || 0
  if (timer.status === 'Paused') {
    const pausedAtMs = Number(timer.pausedAt)
    pausedDurationMs += pausedAtMs ? Math.max(0, nowMs - pausedAtMs) : 0
  }
  return {
    durationMs: Math.max(0, nowMs - startedMs - pausedDurationMs),
    pausedDurationMs,
  }
}
