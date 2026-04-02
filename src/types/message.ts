/**
 * Message type definitions for Claude Code
 */

export interface Message {
  id: string;
  type: 'text' | 'tool_use' | 'tool_result' | 'system';
  content: string | Record<string, any>;
  role?: 'user' | 'assistant';
  timestamp?: number;
}

export interface TextMessage extends Message {
  type: 'text';
  content: string;
}

export interface ToolUseMessage extends Message {
  type: 'tool_use';
  content: {
    id: string;
    name: string;
    input: Record<string, any>;
  };
}

export interface ToolResultMessage extends Message {
  type: 'tool_result';
  content: {
    type: 'text' | 'error' | 'image';
    text?: string;
    error?: string;
  };
}

export interface SystemMessage extends Message {
  type: 'system';
  content: string;
}

export type AnyMessage = TextMessage | ToolUseMessage | ToolResultMessage | SystemMessage;
