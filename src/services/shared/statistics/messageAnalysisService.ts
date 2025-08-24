import type { SlackMessage, TimeRange } from '../../../types';

/**
 * メッセージの時間範囲を計算
 * @param messages - 分析対象のメッセージ配列（古い順にソート済み）
 * @returns 開始時刻と終了時刻
 * @throws メッセージが空の場合はエラー
 */
export const calculateTimeRange = (messages: SlackMessage[]): TimeRange => {
  if (messages.length === 0) {
    throw new Error('メッセージが空の配列です');
  }
  
  const oldestMessage = messages[0]!; // 配列が空でないことを保証済み
  const newestMessage = messages[messages.length - 1]!; // 配列が空でないことを保証済み
  const startTime = new Date(parseFloat(oldestMessage.ts) * 1000);
  const endTime = new Date(parseFloat(newestMessage.ts) * 1000);
  
  return { startTime, endTime };
};

/**
 * 最近のメッセージサンプルを作成
 * @param messages - 分析対象のメッセージ配列
 * @param userNames - ユーザー名マップ
 * @param limit - 取得するメッセージ数（デフォルト: 3）
 * @returns フォーマット済みのメッセージサンプル文字列
 */
export const createRecentMessagesSample = (
  messages: SlackMessage[],
  userNames: Map<string, string>,
  limit: number = 3
): string => {
  const recentMessages = messages.slice(-limit);
  let sample = '';
  
  for (const msg of recentMessages) {
    const userName = userNames.get(msg.user) || 'Unknown';
    const timestamp = new Date(parseFloat(msg.ts) * 1000).toLocaleTimeString('ja-JP', {
      hour: '2-digit',
      minute: '2-digit'
    });
    const text = msg.text.length > 50 ? msg.text.substring(0, 50) + '...' : msg.text;
    sample += `[${timestamp}] ${userName}: ${text}\n`;
  }
  
  return sample;
};
