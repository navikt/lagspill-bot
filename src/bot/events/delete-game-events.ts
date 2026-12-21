import {botLogger} from "../../bot/bot-logger";
import {deleteGameWithId, getGameById} from "../../db";
import {App} from "../../bot/app";
import {deleteGameActionId} from "../../bot/messages/message-actions";
import {getIdFromMessageAction} from "../../utils/app-actions";

export function configureDeleteGameEventsHandler(app: App): void {
    app.action({ type: 'block_actions', action_id: deleteGameActionId }, async ({ack, body, client}) => {
        botLogger.info('Sletter spill')
        const slackChannelId = body.channel?.id ?? ''
        const userId = body.user.id
        const gameId = getIdFromMessageAction(body, deleteGameActionId)
        const game = gameId === null ? null : await getGameById(gameId)
        if (!game) {
            botLogger.info(`Could not find game to delete: ${gameId}`)
            await ack()
            await client.chat.postEphemeral({
                channel: slackChannelId,
                text: 'Fant ikke spillet du prøver å slette',
                user: userId,
            })
            return
        }

        await deleteGameWithId(game.id);
        await ack()
        await client.chat.postEphemeral({
            channel: slackChannelId,
            text: 'Spillet er slettet. Du kan nå starte et nytt spill ved å bruke kommandoen "/lagspill"',
            user: userId,
        })
    })
}