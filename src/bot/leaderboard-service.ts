import type { Block, KnownBlock } from '@slack/types';

import { type GameCategory, getWinsForGameCategoryInYear } from '../db';
import { computeCurrentMonthLeaders, computeMonthlyWinners, detectMonthTransitionWinner } from '../utils/leaderboard';
import { leaderboardBlocks } from './messages/leaderboard';

export async function buildLeaderboardBlocks(
  gameCategory: GameCategory,
  now: Date,
  currentGameDate?: Date
): Promise<(KnownBlock | Block)[]> {
  const year = now.getFullYear();
  const finishedGames = await getWinsForGameCategoryInYear(gameCategory.id, year);
  const monthWinners = computeMonthlyWinners(finishedGames, year, now);
  const currentMonthLeaders = computeCurrentMonthLeaders(finishedGames, year, now);
  const newMonthWinner = currentGameDate
    ? detectMonthTransitionWinner(finishedGames, currentGameDate, year, now)
    : null;

  return leaderboardBlocks(gameCategory.name, currentMonthLeaders, monthWinners, year, now, newMonthWinner);
}
