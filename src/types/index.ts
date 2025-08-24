// Slackメッセージの型定義
export type SlackMessage = {
  user: string;
  text: string;
  ts: string;
  thread_ts?: string;
  type: string;
}

// Slackイベントの型定義
export type SlackEvent = {
  user: string;
  text: string;
  ts: string;
  channel: string;
  event_ts: string;
}

// ユーザー統計の型定義
export type UserStatistics = {
  userStats: Map<string, number>;
  userNames: Map<string, string>;
}

// 時間範囲の型定義
export type TimeRange = {
  startTime: Date;
  endTime: Date;
}