import { App } from '@slack/bolt'
import { expect, test, vi } from 'vitest'

import { configureFinishGameEventsHandler } from '../src/bot/events/finish-game-events'
import { submitFinishGameCallbackId } from '../src/bot/modals/finish-game-modal'
import { finishGameWithId, updateScoreAndPlacement } from '../src/db'

vi.mock('../src/db', () => ({
    finishGameWithId: vi.fn(),
    updateScoreAndPlacement: vi.fn(),
}))

test('rejects a missing score without saving results or closing the game', async () => {
    const app = new App({
        receiver: { init: vi.fn(), start: async () => {}, stop: async () => {} },
        authorize: async () => ({ botId: 'B1', botUserId: 'U2' }),
    })
    configureFinishGameEventsHandler(app)
    const ack = vi.fn(async () => {})

    await app.processEvent({
        ack,
        body: {
            type: 'view_submission',
            team: { id: 'T1' },
            user: { id: 'U1' },
            view: {
                callback_id: submitFinishGameCallbackId,
                private_metadata: 'C1:1',
                state: {
                    values: {
                        '1': { score: { type: 'number_input', value: '0' } },
                        '2': { score: { type: 'number_input', value: null } },
                    },
                },
            },
        },
    })

    expect(ack).toHaveBeenCalledExactlyOnceWith({
        response_action: 'errors',
        errors: { '2': expect.any(String) },
    })
    expect(updateScoreAndPlacement).not.toHaveBeenCalled()
    expect(finishGameWithId).not.toHaveBeenCalled()
})
