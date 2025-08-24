import type { SlackMessage, UserStatistics } from '../../../types';
import { getUserName } from '../user';

/**
 * メッセージからユーザー統計を収集（MCP経由）
 * @param messages - 分析対象のメッセージ配列
 * @returns ユーザー統計（発言数とユーザー名のマップ）
 */
export const collectUserStatistics = async (
  messages: SlackMessage[]
): Promise<UserStatistics> => {
  const userStats = new Map<string, number>();
  const userNames = new Map<string, string>();
  
  for (const message of messages) {
    // ユーザー統計
    userStats.set(message.user, (userStats.get(message.user) || 0) + 1);
    
    // ユーザー名取得（キャッシュ）MCP経由
    if (!userNames.has(message.user)) {
      userNames.set(message.user, await getUserName(message.user));
    }
  }

  return { userStats, userNames };
};

/**
 * ユーザー統計から上位のアクティブユーザーを取得
 * @param userStats - ユーザー発言数統計
 * @param userNames - ユーザー名マップ
 * @param limit - 取得する上位ユーザー数（デフォルト: 3）
 * @returns フォーマット済みの上位アクティブユーザーリスト
 */
export const getTopActiveUsers = (
  userStats: Map<string, number>,
  userNames: Map<string, string>,
  limit: number = 3
): string[] => {
  return Array.from(userStats.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([userId, count]) => `${userNames.get(userId)}(${count}件)`);
};
