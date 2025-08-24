# Slack チャンネル要約Bot

TypeScript実装のSlack Bot。MCPプロトコルとLLMを活用してチャンネルの最近のやり取りを要約します。

## 機能

- 🤖 **LLM要約**: GPT-4o-miniによる自然で分かりやすい要約生成
- 📊 **統計要約**: フォールバック機能として統計ベースの要約も提供
- 🔌 **MCP統合**: Slack MCPサーバー経由でのデータ取得
- 💬 **@botメンション応答**: シンプルなメンション方式で動作
- 🚀 **サーバーレス**: 外部サーバー不要でローカル実行可能

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 環境変数の設定

`.env.example` を参考に `.env` ファイルを作成し、以下の値を設定してください：

```bash
cp .env.example .env
```

```env
# Slack Bot Configuration (Socket Mode用)
SLACK_BOT_TOKEN=xoxb-your-bot-token
SLACK_APP_TOKEN=xapp-your-app-token

# OpenAI Configuration (LLM要約用)
OPENAI_API_KEY=sk-your-openai-api-key

# 注意: サーバーレスモード（Socket Mode）では以下は不要
# SLACK_SIGNING_SECRET=your-signing-secret
# PORT=3000
```

### 3. Slack App の設定

1. [Slack API](https://api.slack.com/apps) でアプリを作成
2. **Socket Mode** を有効化（重要！）
3. **OAuth & Permissions** で以下のスコープを追加：
   - `app_mentions:read`
   - `channels:history`
   - `channels:read`
   - `chat:write`
   - `users:read`
4. **Event Subscriptions** を有効化し、以下のイベントを購読：
   - `app_mention`

**注意**: Socket Modeでは以下は不要です：
- ❌ Request URL設定
- ❌ Signing Secret
- ❌ Message events（要約時にのみ履歴を取得）

### 4. MCPサーバー設定

`mcp.json`ファイルでSlack MCPサーバーが設定されています：

```json
{
  "mcpServers": {
    "slack": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-slack"],
      "env": {
        "SLACK_TOKEN": "your-slack-bot-token"
      }
    }
  }
}
```

### 5. Bot起動

```bash
npm start
```

## 使用方法

### Bot の起動

本番環境：
```bash
npm start
```

開発モード（TypeScript watch付き）：
```bash
npm run dev
```

型チェックのみ：
```bash
npm run type-check
```

ビルドのみ：
```bash
npm run build
```

### @botメンション

Botをメンションして以下のキーワードを使用：

- **"要約"** - GPT-4o-miniによるLLM要約を生成
- **"まとめ"** - GPT-4o-miniによるLLM要約を生成  
- **"summary"** - GPT-4o-miniによるLLM要約を生成

### 使用例

```
@bot 要約
→ GPT-4o-miniがチャンネルの最近の会話を分析し、自然で読みやすい要約を生成
   📝 主な話題、参加者、重要なポイント、結論・決定事項などを含む

@bot まとめ
→ 同様のLLM要約を表示（LLM失敗時は統計要約にフォールバック）

@bot help
→ ヘルプメッセージを表示
```

## アーキテクチャ

```
Slack 要約Bot (MCP統合 + LLM)
├── Socket Connection (Slackからのリアルタイムイベント受信)
├── Slack MCP Client (Slack MCPサーバー経由でデータ取得)
├── OpenAI SDK (GPT-4o-miniによるLLM要約)
├── Channel Summarizer (要約オーケストレーター)
└── Statistics Services (フォールバック用統計要約)
```

**特徴:**
- 🤖 **LLM統合**: GPT-4o-miniによる高品質な要約
- 🔌 **MCP対応**: Model Context Protocolでの外部連携
- 🚀 **サーバーレス**: 外部サーバー不要
- 🔄 **フォールバック**: LLM失敗時の統計要約
- 🏗️ **モジュラー**: ドメイン駆動設計によるクリーンアーキテクチャ

### 主要コンポーネント

```
src/
├── index.ts                              # メインアプリケーション
├── config/env.ts                         # 環境変数管理
├── types/index.ts                        # 型定義
├── utils/messageFilters.ts               # 純粋関数（メッセージフィルタリング）
└── services/
    ├── channel-summarize/
    │   └── channelSummarizer.ts          # 要約オーケストレーター
    └── shared/
        ├── mcp/
        │   ├── mcpClient.ts              # MCP Client Factory
        │   └── llmService.ts             # OpenAI SDK統合
        ├── channel/channelService.ts     # Slack MCP経由チャンネル操作
        ├── user/userService.ts           # Slack MCP経由ユーザー操作
        ├── statistics/                   # 統計処理サービス群
        └── formatting/                   # 要約フォーマット
```

## 要約機能詳細

### LLM要約（メイン機能）

GPT-4o-miniによる自然で読みやすい要約：

- **📝 チャンネル要約**: 会話の全体的な流れを把握
- **📊 主な話題**: 議論された主要なトピック
- **👥 参加者**: 会話に参加したメンバー
- **💬 重要なポイント**: 特に注目すべき発言や情報
- **🔍 結論・決定事項**: 最終的な合意や決定内容

### 統計要約（フォールバック）

LLM利用不可時の統計ベース要約：

- **統計情報**: 期間、メッセージ数、参加者数
- **アクティブユーザー**: 投稿数上位3名
- **主要キーワード**: 頻出単語上位5個（ストップワード除外）
- **最近のやり取り**: 最新3件のメッセージ抜粋

### 分析対象

- 最新50件のメッセージ（設定変更可能）
- Slack MCP経由でデータ取得
- ボットメッセージとシステムメッセージは除外
- テキストを含む通常のメッセージのみ

### MCP統合

- **Slack MCP**: チャンネル履歴、ユーザー情報、チャンネル情報を取得
- **設定ファイル**: `mcp.json`でMCPサーバー設定を管理
- **テスト環境**: MCPプロトコルの動作確認が可能

## 開発

### テスト実行

```bash
npm test
```

### ファイル監視モード

```bash
npm run dev
```

## ライセンス

MIT License