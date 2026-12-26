import { describe, expect, it } from 'vitest'
import { finishTimer, getRunningElapsedMs, pauseTimer, resumeTimer } from './calculations'

describe('focus timer calculations', () => {
  it('counts a continuously running timer without paused time', () => {
    const timer = {
      startedAt: new Date(0).toISOString(),
      status: 'Running',
      pausedDurationMs: 0,
      pausedAt: null,
    }
    expect(getRunningElapsedMs(timer, 10 * 60000)).toBe(600000)
  })

  it('excludes pause time across pause and resume cycles', () => {
    let timer = {
      startedAt: new Date(0).toISOString(),
      status: 'Running',
      pausedDurationMs: 0,
      pausedAt: null,
    }
    timer = pauseTimer(timer, 10 * 60000)
    expect(getRunningElapsedMs(timer, 20 * 60000)).toBe(600000)
    timer = resumeTimer(timer, 20 * 60000)
    expect(getRunningElapsedMs(timer, 25 * 60000)).toBe(900000)
  })

  it('creates an accurate completed session and excludes the current pause', () => {
    const timer = {
      startedAt: new Date(0).toISOString(),
      status: 'Paused',
      pausedDurationMs: 2 * 60000,
      pausedAt: 15 * 60000,
    }
    expect(finishTimer(timer, 20 * 60000)).toEqual({
      durationMs: 13 * 60000,
      pausedDurationMs: 7 * 60000,
    })
  })
})
