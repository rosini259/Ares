import { beforeEach, describe, expect, it } from 'vitest'
import { ids, resetDatabase } from '@/data/fixtures'
import { getActivityLog } from '@/data/activityLog'

describe('getActivityLog', () => {
  beforeEach(() => {
    resetDatabase()
  })

  it('returns the client activity log, newest first', () => {
    const log = getActivityLog(ids['client-1'])
    expect(log).toHaveLength(3)
    const timestamps = log.map((entry) => new Date(entry.timestamp).getTime())
    expect([...timestamps].sort((a, b) => b - a)).toEqual(timestamps)
  })

  it('returns an empty list when a client has no entries', () => {
    expect(getActivityLog(ids['client-3'])).toHaveLength(0)
  })
})
