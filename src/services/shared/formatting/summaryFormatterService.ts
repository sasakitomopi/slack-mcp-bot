import type { SlackMessage, TimeRange } from '../../../types';

/**
 * 要約文を整形して生成
 * @param channelName - チャンネル名
 * @param messages - メッセージ配列
 * @param timeRange - 時間範囲
 * @param userStats - ユーザー統計
 * @param topUsers - 上位アクティブユーザー
 * @param topKeywords - 上位キーワード
 * @param recentMessagesSample - 最近のメッセージサンプル
 * @returns フォーマット済み要約文
 */
export const formatSummary = (
  channelName: string,
  messages: SlackMessage[],
  timeRange: TimeRange,
  userStats: Map<string, number>,
  topUsers: string[],
  topKeywords: string[],
  recentMessagesSample: string
): string => {
  let summary = `📝 *#${channelName} チャンネル要約*\n\n`;
  summary += `📊 **統計情報**\n`;
  summary += `• 期間: ${timeRange.startTime.toLocaleDateString('ja-JP')} ${timeRange.startTime.toLocaleTimeString('ja-JP', {hour: '2-digit', minute: '2-digit'})} ～ ${timeRange.endTime.toLocaleDateString('ja-JP')} ${timeRange.endTime.toLocaleTimeString('ja-JP', {hour: '2-digit', minute: '2-digit'})}\n`;
  summary += `• メッセージ数: ${messages.length}件\n`;
  summary += `• 参加者数: ${userStats.size}人\n\n`;

  if (topUsers.length > 0) {
    summary += `👥 **アクティブユーザー**\n`;
    summary += `${topUsers.join(', ')}\n\n`;
  }

  if (topKeywords.length > 0) {
    summary += `🔤 **主要キーワード**\n`;
    summary += `${topKeywords.join(', ')}\n\n`;
  }

  if (recentMessagesSample) {
    summary += `💬 **最近のやり取り（抜粋）**\n`;
    summary += recentMessagesSample;
  }

  return summary;
};
