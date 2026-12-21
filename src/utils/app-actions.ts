import type { BlockAction } from '@slack/bolt'

import { botLogger } from '../bot/bot-logger'

export function getIdFromMessageAction(body: BlockAction, actionId: string): number | null {
    const bodyAction = body.actions.find((action) => action.action_id === actionId)
    const numericalValue = Number.parseInt(bodyAction?.type === 'button' ? bodyAction.value ?? '' : '')
    if (Number.isNaN(numericalValue)) {
        botLogger.info(`Could not find a numeric ID in action: ${actionId}`)
        return null
    }
    return numericalValue
}