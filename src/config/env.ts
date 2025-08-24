import { config } from 'dotenv';

// .envファイルを読み込み
config();

// 環境変数のバリデーション
function validateEnvVar(name: string, value: string | undefined): string {
  if (!value || value.trim() === '') {
    throw new Error(`必須環境変数 ${name} が設定されていません`);
  }
  return value.trim();
}

// 必須環境変数をバリデーション付きでエクスポート
export const SLACK_BOT_TOKEN = validateEnvVar('SLACK_BOT_TOKEN', process.env.SLACK_BOT_TOKEN);
export const SLACK_APP_TOKEN = validateEnvVar('SLACK_APP_TOKEN', process.env.SLACK_APP_TOKEN);
export const SLACK_TEAM_ID = validateEnvVar('SLACK_TEAM_ID', process.env.SLACK_TEAM_ID);
export const OPENAI_API_KEY = validateEnvVar('OPENAI_API_KEY', process.env.OPENAI_API_KEY);
