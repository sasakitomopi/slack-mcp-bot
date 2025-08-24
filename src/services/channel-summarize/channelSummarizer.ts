import type { SlackMessage } from '../../types';
import { getChannelMessages, getChannelName } from '../shared/channel';
import { collectUserStatistics, getTopActiveUsers } from '../shared/statistics/userStatisticsService';
import { extractKeywords, getTopKeywords } from '../shared/statistics/keywordAnalysisService';
import { calculateTimeRange, createRecentMessagesSample } from '../shared/statistics/messageAnalysisService';
import { formatSummary } from '../shared/formatting/summaryFormatterService';
import { summarizeWithLLM } from '../shared/mcp/llmService';

// 要約方法の型定義
export type SummaryMethod = 'llm' | 'statistics';

// 要約サービスの型定義
export interface ChannelSummarizer {
  summarizeChannel: (channelId: string, messageCount?: number, method?: SummaryMethod) => Promise<string>;
}

/**
 * チャンネル要約サービスを作成（MCP統合）
 * @returns チャンネル要約サービスインスタンス
 */
export const createChannelSummarizer = (): ChannelSummarizer => {

  /**
   * メッセージからチャンネル要約を生成
   * 各種統計サービスを組み合わせて要約を生成する
   * @param messages - 分析対象のメッセージ配列
   * @param channelName - チャンネル名
   * @returns 生成された要約文
   */
  const generateSummary = async (messages: SlackMessage[], channelName: string): Promise<string> => {
    if (messages.length === 0) {
      return '📝 このチャンネルには最近のメッセージがありません。';
    }

    // 各種統計とデータを収集
    const { userStats, userNames } = await collectUserStatistics(messages);
    const keywords = extractKeywords(messages);
    const topKeywords = getTopKeywords(keywords);
    const topUsers = getTopActiveUsers(userStats, userNames);
    const timeRange = calculateTimeRange(messages);
    const recentMessagesSample = createRecentMessagesSample(messages, userNames);

    // 要約を整形して返す
    return formatSummary(channelName, messages, timeRange, userStats, topUsers, topKeywords, recentMessagesSample);
  };

  /**
   * チャンネル要約のメイン関数
   * @param channelId - 要約対象のチャンネルID
   * @param messageCount - 取得するメッセージ数（デフォルト: 50）
   * @param method - 要約方法（デフォルト: 'llm'）
   * @returns 生成された要約文
   */
  const summarizeChannel = async (channelId: string, messageCount: number = 50, method: SummaryMethod = 'llm'): Promise<string> => {
    try {
      const [messages, channelName] = await Promise.all([
        getChannelMessages(channelId, messageCount),
        getChannelName(channelId)
      ]);

      if (method === 'llm') {
        // LLMによる要約（メイン機能）MCP経由
        const { userNames } = await collectUserStatistics(messages);
        return await summarizeWithLLM(messages, channelName, userNames);
      } else {
        // 統計ベースの要約（フォールバック）
        return await generateSummary(messages, channelName);
      }
    } catch (error) {
      console.error('チャンネル要約エラー:', error);
      // LLMエラー時は統計要約にフォールバック
      if (method === 'llm') {
        console.log('LLM要約に失敗、統計要約にフォールバックします');
        return await summarizeChannel(channelId, messageCount, 'statistics');
      }
      return '❌ チャンネルの要約生成中にエラーが発生しました。';
    }
  };

  return {
    summarizeChannel
  };
};
