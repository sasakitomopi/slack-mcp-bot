import { SlackMessage } from '../../../types';
import { filterValidMessages } from '../../../utils/messageFilters';
import { createSlackMCPClient } from '../mcp/mcpClient';

/**
 * Slackチャンネルの履歴を取得する（MCP経由）
 * @param channelId - チャンネルID
 * @param count - 取得するメッセージ数（デフォルト: 50）
 * @returns 生のメッセージ配列
 */
export const fetchChannelHistory = async (
  channelId: string,
  count: number = 50
): Promise<any[]> => {
  try {
    const mcpClient = await createSlackMCPClient();
    
    // MCP経由でチャンネル履歴を取得
    const result = await mcpClient.callTool({
      name: 'slack_get_channel_history',
      arguments: {
        channel_id: channelId,
        limit: count
      }
    });

    return (result.content as any)?.[0]?.text ? JSON.parse((result.content as any)[0].text).messages || [] : [];
  } catch (error) {
    console.error('チャンネル履歴取得エラー (MCP):', error);
    return [];
  }
};

/**
 * チャンネル名を取得（MCP経由）
 * @param channelId - チャンネルID
 * @returns チャンネル名（取得できない場合は'Unknown Channel'）
 */
export const getChannelName = async (channelId: string): Promise<string> => {
  try {
    const mcpClient = await createSlackMCPClient();
    
    // MCP経由でチャンネル一覧を取得してマッチングするチャンネルを探す
    const result = await mcpClient.callTool({
      name: 'slack_list_channels',
      arguments: {}
    });

    const channelsData = (result.content as any)?.[0]?.text ? JSON.parse((result.content as any)[0].text) : null;
    const channels = channelsData?.channels || [];
    
    // channelIdに一致するチャンネルを探す
    const targetChannel = channels.find((channel: any) => channel.id === channelId);
    return targetChannel?.name || `Channel(${channelId})`;
  } catch (error) {
    console.error('チャンネル名取得エラー (MCP):', error);
    // エラー時はチャンネルIDをそのまま返す（フォールバック）
    return `Channel(${channelId})`;
  }
};

/**
 * チャンネルから有効なメッセージを取得（MCP経由）
 * 履歴取得 → フィルタリングの組み合わせ処理
 * @param channelId - チャンネルID
 * @param count - 取得するメッセージ数（デフォルト: 50）
 * @returns 有効なメッセージ配列（古い順）
 */
export const getChannelMessages = async (
    channelId: string,
    count: number = 50
  ): Promise<SlackMessage[]> => {
    const rawMessages = await fetchChannelHistory(channelId, count);
    return filterValidMessages(rawMessages);
  };