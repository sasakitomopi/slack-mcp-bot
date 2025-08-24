import type { SlackMessage } from '../types';

/**
 * メッセージをフィルタリングして有効なもののみを抽出
 * ボットメッセージ、システムメッセージ、テキストのないメッセージを除外し、
 * 古い順に並び替える
 * 
 * 純粋関数：副作用なし、外部依存なし
 * @param rawMessages - 生のメッセージ配列
 * @returns フィルタリング済みのメッセージ配列（古い順）
 */
export const filterValidMessages = (rawMessages: any[]): SlackMessage[] => {
  return rawMessages
    .filter((msg: any) => 
      msg.type === 'message' && 
      msg.text && 
      !msg.bot_id && 
      !msg.subtype
    )
    .reverse() as SlackMessage[]; // 古い順に並び替え
};
