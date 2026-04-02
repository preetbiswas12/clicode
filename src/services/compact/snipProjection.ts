/**
 * Message snipping projection - calculates impact before actually snipping
 */

import type { Message } from '../types/message';

export interface SnipProjection {
  currentTokenCount: number;
  projectedTokenCount: number;
  tokensSaved: number;
  messagesToRemove: number;
  canAchieveTarget: boolean;
  confidence: number;
}

/**
 * Project the token reduction without modifying messages
 */
export function projectSnip(
  messages: Message[],
  targetTokens?: number
): SnipProjection {
  const currentTokenCount = calculateTotalTokens(messages);
  
  // Find how many messages we'd need to remove
  let messagesToRemove = 0;
  let projectedTokenCount = currentTokenCount;
  
  if (targetTokens && currentTokenCount > targetTokens) {
    const excess = currentTokenCount - targetTokens;
    let removed = 0;
    
    // Remove from oldest messages first (except most recent 3)
    for (let i = messages.length - 4; i >= 0 && removed < excess; i--) {
      removed += estimateTokens(messages[i]);
      messagesToRemove++;
      projectedTokenCount -= estimateTokens(messages[i]);
    }
  }
  
  return {
    currentTokenCount,
    projectedTokenCount,
    tokensSaved: currentTokenCount - projectedTokenCount,
    messagesToRemove,
    canAchieveTarget: !targetTokens || projectedTokenCount <= targetTokens,
    confidence: calculateConfidence(messages.length, messagesToRemove),
  };
}

/**
 * Calculate total tokens in message group
 */
export function calculateTotalTokens(messages: Message[]): number {
  return messages.reduce((sum, msg) => sum + estimateTokens(msg), 0);
}

/**
 * Estimate tokens for a single message
 */
export function estimateTokens(message: Message): number {
  const content = typeof message.content === 'string' 
    ? message.content 
    : JSON.stringify(message.content);
  
  // Rough estimate: ~4 chars per token
  const bodyTokens = Math.ceil(content.length / 4);
  const overhead = 10; // for message structure
  
  return bodyTokens + overhead;
}

/**
 * Calculate confidence in the projection (0-1)
 */
export function calculateConfidence(totalMessages: number, toRemove: number): number {
  // Removing very few = high confidence
  // Removing most = lower confidence
  const ratio = toRemove / Math.max(totalMessages, 1);
  
  if (ratio < 0.2) return 0.95;
  if (ratio < 0.4) return 0.85;
  if (ratio < 0.6) return 0.70;
  if (ratio < 0.8) return 0.50;
  return 0.30;
}

/**
 * Validate that a projection won't lose critical context
 */
export function validateProjection(
  messages: Message[],
  toRemove: number
): { valid: boolean; reason?: string } {
  // Keep at least 3 messages for context
  if (messages.length - toRemove < 3) {
    return {
      valid: false,
      reason: 'Would remove too many messages, losing critical context'
    };
  }
  
  // Ensure we keep at least one user message recently
  const recentUserMessage = messages
    .slice(-5)
    .some(m => m.type === 'text' && m.role === 'user');
  
  if (!recentUserMessage) {
    return {
      valid: false,
      reason: 'Would lose recent user context'
    };
  }
  
  return { valid: true };
}
