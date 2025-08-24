import type { SlackMessage } from '../../../types';

// ストップワードの定義（日本語と英語の一般的な単語）
const STOP_WORDS = new Set([
  'の', 'です', 'ます', 'した', 'する', 'ある', 'いる', 'これ', 'それ', 'この', 'その', 
  'に', 'を', 'は', 'が', 'で', 'と', 'も', 'から', 'まで', 'について', 'として', 'という',
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 
  'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 
  'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'must'
]);

/**
 * メッセージからキーワードを抽出
 * @param messages - 分析対象のメッセージ配列
 * @returns キーワードと出現回数のマップ
 */
export const extractKeywords = (messages: SlackMessage[]): Map<string, number> => {
  const keywords = new Map<string, number>();

  for (const message of messages) {
    const words = message.text
      .toLowerCase()
      .replace(/[^\w\s\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 2 && !STOP_WORDS.has(word));

    for (const word of words) {
      keywords.set(word, (keywords.get(word) || 0) + 1);
    }
  }

  return keywords;
};

/**
 * キーワードから上位のものを取得
 * @param keywords - キーワードと出現回数のマップ
 * @param limit - 取得する上位キーワード数（デフォルト: 5）
 * @returns フォーマット済みの上位キーワードリスト
 */
export const getTopKeywords = (keywords: Map<string, number>, limit: number = 5): string[] => {
  return Array.from(keywords.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word, count]) => `${word}(${count}回)`);
};
