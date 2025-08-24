import { createSlackMCPClient } from '../mcp/mcpClient';

/**
 * ユーザー名を取得（MCP経由）
 * @param userId - ユーザーID
 * @returns ユーザー名（取得できない場合は'Unknown User'）
 */
export const getUserName = async (userId: string): Promise<string> => {
  try {
    const mcpClient = await createSlackMCPClient();
    
    // MCP経由でユーザー情報を取得
    const result = await mcpClient.callTool({
      name: 'get_user_profile',
      arguments: {
        user: userId
      }
    });

    const userInfo = (result.content as any)?.[0]?.text ? JSON.parse((result.content as any)[0].text) : null;
    return userInfo?.real_name || userInfo?.name || 'Unknown User';
  } catch (error) {
    console.error('ユーザー名取得エラー (MCP):', error);
    return 'Unknown User';
  }
};
