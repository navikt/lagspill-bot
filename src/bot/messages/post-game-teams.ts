import type { KnownBlock, MrkdwnElement, SectionBlock } from '@slack/types'

import { getTeamMembersString } from '../../utils/gameteam'
import { type GameTeamWithMembers } from '../../db/gameteam'

export function postGameResultsBlocks(gameTeams: GameTeamWithMembers[]): KnownBlock[] {
    const fields = gameTeams.flatMap<MrkdwnElement>((team) => {
        return [
            {
                type: 'mrkdwn',
                text: `*Plass nr ${team.placement}*\n ${getTeamMembersString(team)}`,
            },
            {
                type: 'mrkdwn',
                text: `${team.score} poeng`,
            },
        ]
    })
    return [
        {
            type: 'header',
            text: {
                type: 'plain_text',
                text: 'Her er resultatene fra det siste spillet!',
                emoji: true,
            },
        },
        {
            type: "section",
            fields,
        }
    ]
}
export function postGameTeamsMessageBlocks(gameTeams: GameTeamWithMembers[], gamelink?: string): KnownBlock[] {
    const teams = gameTeams.flatMap<SectionBlock>((team, index) => [
        {
            type: 'section',
            text: {
                type: 'plain_text',
                text: `Lag ${index + 1}`,
            },
        },
        {
            type: 'section',
            text: {
                type: 'plain_text',
                text: `${getTeamMembersString(team)}`,
            },
        },
    ])
    const gamelinkBlock: SectionBlock | undefined = gamelink
        ? {
              type: 'section',
              text: {
                  type: 'mrkdwn',
                  text: `<${gamelink}|Link til spill>`,
              },
          }
        : undefined
    return [
        {
            type: 'header',
            text: {
                type: 'plain_text',
                text: `Her er lagene, sett i gang!`,
                emoji: true,
            },
        },
        ...(gamelinkBlock ? [gamelinkBlock] : []),
        ...teams,
    ]
}
