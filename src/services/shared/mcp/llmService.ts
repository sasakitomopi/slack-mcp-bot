import OpenAI from 'openai';
import type { SlackMessage } from '../../../types';
import { OPENAI_API_KEY } from '../../../config/env';

// OpenAIクライアントの初期化
const openai = new OpenAI({
  apiKey: OPENAI_API_KEY,
});

/**
 * メッセージ配列をLLMで要約
 * @param messages - 要約対象のメッセージ配列
 * @param channelName - チャンネル名
 * @param userNames - ユーザー名マップ
 * @returns LLMによる要約文
 */
export const summarizeWithLLM = async (
  messages: SlackMessage[],
  channelName: string,
  userNames: Map<string, string>
): Promise<string> => {
  if (messages.length === 0) {
    return '📝 このチャンネルには最近のメッセージがありません。';
  }

  // メッセージを読みやすい形式に変換
  const conversationText = messages
    .map(msg => {
      const userName = userNames.get(msg.user) || 'Unknown User';
      const timestamp = new Date(parseFloat(msg.ts) * 1000).toLocaleString('ja-JP');
      return `[${timestamp}] ${userName}: ${msg.text}`;
    })
    .join('\n');

  const prompt = `
以下は「#${channelName}」チャンネルでの会話ログです。
この会話を簡潔で分かりやすく要約してください。

要約の形式：
- 📝 **#${channelName} チャンネル要約**
- 📊 **主な話題**: 
- 👥 **参加者**: 
- 💬 **重要なポイント**: 
- 🔍 **結論・決定事項**: 

会話ログ:
${conversationText}

注意：
- 簡潔で読みやすく
- 重要な情報を漏らさない
- 日本語で出力
- 絵文字を適切に使用
`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini', // コスト効率の良いモデル
      max_tokens: 1000,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7
    });

    // レスポンスからテキストを抽出
    const content = response.choices[0]?.message?.content;
    if (content) {
      return content;
    } else {
      throw new Error('空のレスポンスが返されました');
    }
  } catch (error) {
    console.error('LLM要約エラー:', error);
    return '❌ LLMによる要約生成中にエラーが発生しました。統計ベースの要約をご利用ください。';
  }
};
