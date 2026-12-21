import { App } from '../../bot/app'
import {botLogger} from "../../bot/bot-logger";
import {
    finishGameWithId, getActiveGameById, getGameById, getGameCategoryById,
    getGameTeamWithTeamMembers,
    getGameWithGameTeams,
    updateScoreAndPlacement
} from "../../db";
import {postGameResultsBlocks} from "../../bot/messages/post-game-teams";
import {buildLeaderboardBlocks} from "../leaderboard-service";
import {finishGameActionId} from "../../bot/messages/message-actions";
import {finishGameModal, submitFinishGameCallbackId} from "../../bot/modals/finish-game-modal";
import {getIdFromMessageAction} from "../../utils/app-actions";
import {getFromMetaData} from "../../utils/metadata";

export function configureFinishGameEventsHandler(app: App): void {
    //Button click action
    app.action({ type: 'block_actions', action_id: finishGameActionId }, async ({client, body, ack}) => {
        const slackChannelId = body.channel?.id ?? ''
        const slackUserId = body.user.id
        const gameId = getIdFromMessageAction(body, finishGameActionId);
        if(!gameId) {
            throw new Error('gameid not found in action finishgameaction')
        }
        const game = await getActiveGameById(gameId)
        const gameWithGameTeams = game && (await getGameWithGameTeams(game.id))
        const teamsWithMembers =
            gameWithGameTeams && (await Promise.all(gameWithGameTeams.teams.map((team) => getGameTeamWithTeamMembers(team.id))))
        if (!teamsWithMembers || !teamsWithMembers.every((team) => team !== null)) {
            await ack()
            await client.chat.postEphemeral({
                channel: slackChannelId,
                text: 'Fant ikke spillet du prøver å fullføre',
                user: slackUserId,
            })
            return
        }
        await ack()
        await client.views.open({
            trigger_id: body.trigger_id,
            view: finishGameModal(slackChannelId, gameId, teamsWithMembers),
        })
    })
    //Modal submit
    app.view(submitFinishGameCallbackId, async ({body, view, ack, client}) => {
        const {slackChannelId, gameId} = getFromMetaData(body);
        const slackUserId = body.user.id
        if(Number.isNaN(gameId)) {
            botLogger.info(`Could not find gameid in submitFinishGameCallbackId`)
            await ack()
            return
        }
        const errors: Record<string, string> = {}
        const sortedScoresWithIds: { id: number; score: number }[] = []
        for (const [blockId, inputs] of Object.entries(view.state.values)) {
            const value = inputs.score?.value?.trim()
            const score = value ? Number(value) : NaN
            if (!Number.isSafeInteger(score) || score < 0) {
                errors[blockId] = 'Skriv inn et heltall på 0 eller mer.'
            } else {
                sortedScoresWithIds.push({ id: Number.parseInt(blockId), score })
            }
        }
        if (Object.keys(errors).length > 0) {
            await ack({ response_action: 'errors', errors })
            return
        }
        sortedScoresWithIds.sort((a, b) => b.score - a.score)
        const gameTeamPromises = sortedScoresWithIds.map((idAndScore, index) => {
            botLogger.info(`update score for gameTeam ${idAndScore.id}, score: ${idAndScore.score}`)
            return updateScoreAndPlacement(idAndScore.id, idAndScore.score, index + 1);
        })
        const updatedGameTeams = await Promise.all(gameTeamPromises);
        await finishGameWithId(gameId);

        await ack()
        await client.chat.postEphemeral({
            channel: slackChannelId,
            text: 'Takk, spillet er fullført. Start et nytt spill med kommandoen /lagspill',
            user: slackUserId,
        })
        await client.chat.postMessage({
            channel: slackChannelId,
            blocks: postGameResultsBlocks(updatedGameTeams),
        })

        const finishedGame = await getGameById(gameId)
        if (finishedGame) {
            const gameCategory = await getGameCategoryById(finishedGame.gameCategoryId)
            if (gameCategory) {
                const now = new Date()
                await client.chat.postMessage({
                    channel: slackChannelId,
                    text: `Ledertavle – ${gameCategory.name} ${now.getFullYear()}`,
                    blocks: await buildLeaderboardBlocks(gameCategory, now, finishedGame.date ?? undefined),
                })
            }
        }
    })
}
