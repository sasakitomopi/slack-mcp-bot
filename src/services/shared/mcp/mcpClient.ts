import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { SLACK_BOT_TOKEN, SLACK_TEAM_ID } from '../../../config/env';

/**
 * MCP Client を作成してSlackサーバーに接続
 */
export const createSlackMCPClient = async () => {
  console.log('🔌 MCP: Slack MCPクライアント作成開始...');
  console.log('🔑 MCP: トークン確認:', SLACK_BOT_TOKEN ? `${SLACK_BOT_TOKEN.slice(0, 10)}...` : '❌未設定');
  console.log('🏢 MCP: チームID確認:', SLACK_TEAM_ID ? `${SLACK_TEAM_ID}` : '❌未設定');
  
  try {
    const transport = new StdioClientTransport({
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-slack'],
      env: {
        SLACK_BOT_TOKEN: SLACK_BOT_TOKEN,
        SLACK_TEAM_ID: SLACK_TEAM_ID,
      }
    });

    console.log('📡 MCP: トランスポート作成完了');

    const client = new Client({
      name: 'slack-mcp-bot',
      version: '1.0.0'
    }, {
      capabilities: {}
    });

    console.log('🔗 MCP: クライアント接続中...');
    await client.connect(transport);
    console.log('✅ MCP: Slack接続成功!');
    return client;
  } catch (error) {
    console.error('❌ MCP: Slack接続エラー:', error);
    throw error;
  }
};


