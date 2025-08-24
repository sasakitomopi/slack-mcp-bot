import SlackBolt from '@slack/bolt';
const { App } = SlackBolt;
import { createChannelSummarizer } from './services/channel-summarize';
import type { SlackEvent } from './types';
import { SLACK_APP_TOKEN, SLACK_BOT_TOKEN, SLACK_TEAM_ID } from './config/env';

// Socket Mode使用でサーバーレス動作
const app = new App({
  token: SLACK_BOT_TOKEN,
  appToken: SLACK_APP_TOKEN,
  socketMode: true, // サーバーレスモード
  // signingSecretはSocket Modeでは不要
});

// サービス初期化（MCP統合）
const summarizer = createChannelSummarizer();

// メンション処理（要約機能のみ）
app.event('app_mention', async ({ event, logger }: any) => {
  console.log('🎯 メンション受信!', {
    channel: event.channel,
    user: event.user,
    text: event.text,
    ts: event.ts
  });
  
  try {
    const slackEvent = event as SlackEvent;
    const text = slackEvent.text.toLowerCase();
    
    console.log('📝 メンション内容:', text);
    
    if (text.includes('要約') || text.includes('まとめ') || text.includes('summary')) {
      console.log('✅ 要約キーワード検出! 要約処理開始...');
      // チャンネルの要約を生成
      console.log('🔄 要約生成中...');
      const summary = await summarizer.summarizeChannel(slackEvent.channel);
      console.log('📊 要約完成:', summary.slice(0, 100) + '...');
      
      console.log('💬 Slack返信送信中...');
      await app.client.chat.postMessage({
        channel: slackEvent.channel,
        text: summary,
        thread_ts: slackEvent.ts
      });
      console.log('✅ 返信送信完了!');
    } else {
      console.log('ℹ️ ヘルプメッセージ送信中...');
      // ヘルプメッセージ
      await app.client.chat.postMessage({
        channel: slackEvent.channel,
        text: '📝 *チャンネル要約Bot*\n\n「要約」「まとめ」「summary」とメンションすると、このチャンネルの最近のやり取りを要約します。\n\n例: `@bot 要約`',
        thread_ts: slackEvent.ts
      });
    }
  } catch (error) {
    console.error('❌ メンション処理エラー:', error);
    logger.error('メンション処理エラー:', error);
    const slackEvent = event as SlackEvent;
    await app.client.chat.postMessage({
      channel: slackEvent.channel,
      text: '❌ 要約の生成に失敗しました。しばらく時間をおいて再度お試しください。',
      thread_ts: slackEvent.ts
    });
  }
});

// デバッグ用ログ
console.log('🚀 Bot起動準備中...');
console.log('📋 環境変数確認:');
console.log('  SLACK_BOT_TOKEN:', SLACK_BOT_TOKEN ? `${SLACK_BOT_TOKEN.slice(0, 10)}...` : '❌未設定');
console.log('  SLACK_APP_TOKEN:', SLACK_APP_TOKEN ? `${SLACK_APP_TOKEN.slice(0, 10)}...` : '❌未設定');
console.log('  OPENAI_API_KEY:', process.env.OPENAI_API_KEY ? `${process.env.OPENAI_API_KEY.slice(0, 10)}...` : '❌未設定');
console.log('  SLACK_TEAM_ID:', SLACK_TEAM_ID ? `${SLACK_TEAM_ID}` : '❌未設定');

// アプリ起動（サーバーレス）
(async (): Promise<void> => {
  try {
    console.log('🔌 Socket Mode接続開始...');
    await app.start(); // ポート指定なし = Socket Mode
    console.log('⚡️ チャンネル要約Bot started!');
    console.log('📝 使用方法: @bot 要約');
    console.log('🎯 メンション待機中...');
    
  } catch (error) {
    console.error('❌ アプリ起動エラー:', error);
    process.exit(1);
  }
})();
