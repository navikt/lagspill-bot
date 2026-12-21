import { afterEach, expect, test, vi } from 'vitest'

import { getServerEnv } from '../src/utils/env'

afterEach(() => {
    vi.unstubAllEnvs()
})

test('names missing environment variables without including configured values', () => {
    vi.stubEnv('SLACK_APP_TOKEN', 'configured')
    vi.stubEnv('SLACK_BOT_TOKEN', undefined)
    vi.stubEnv('SLACK_SIGNING_SECRET', undefined)

    expect(getServerEnv).toThrow('The following envs are missing: SLACK_SIGNING_SECRET, SLACK_BOT_TOKEN')
})
