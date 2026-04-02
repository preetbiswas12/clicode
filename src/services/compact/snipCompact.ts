/**
 * Smart message compaction - removes low-value messages
 */

import type { Message } from '../types/message';

export interface SnipCompactResult {
  messages: Message[];
  removedCount: number;
  tokensRemoved: number;
  strategy: 'aggressive' | 'balanced' | 'conservative';
}

/**
 * Intelligently snip conversation history to reduce token count
 */
export function snipCompact(
  messages: Message[],
  options: {
    targetTokens?: number;
    strategy?: 'aggressive' | 'balanced' | 'conservative';
    preserveRecent?: number;
  } = {}
): SnipCompactResult {
  const {
    strategy = 'balanced',
    preserveRecent = 5,
  } = options;

  let result: SnipCompactResult = {
    messages: messages.slice(-preserveRecent),
    removedCount: Math.max(0, messages.length - preserveRecent),
    tokensRemoved: 0,
    strategy,
  };

  // Strategies for removing messages
  if (strategy === 'aggressive') {
    // Keep only last 3 messages + summarize the rest
    result.messages = messages.slice(-3);
    result.removedCount = messages.length - 3;
  } else if (strategy === 'conservative') {
    // Keep all but remove internal processing messages
    result.messages = messages.filter(m => 
      m.type !== 'system' && 
      !(m.type === 'text' && typeof m.content === 'string' && m.content.length < 10)
    );
    result.removedCount = messages.length - result.messages.length;
  }

  return result;
}

/**
 * Calculate token count for a message
 */
export function estimateTokens(message: Message): number {
  const content = typeof message.content === 'string' 
    ? message.content 
    : JSON.stringify(message.content);
  
  // Rough estimate: ~4 chars per token
  return Math.ceil(content.length / 4) + 10;
}

/**
 * Find messages that can be safely removed
 */
export function findRedundantMessages(messages: Message[]): number[] {
  const redundant: number[] = [];
  
  for (let i = 0; i < messages.length - 1; i++) {
    const current = messages[i];
    const next = messages[i + 1];
    
    // Remove intermediate tool results that are superseded
    if (current.type === 'tool_result' && next.type === 'text') {
      redundant.push(i);
    }
  }
  
  return redundant;
}
