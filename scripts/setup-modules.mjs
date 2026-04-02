#!/usr/bin/env node

/**
 * Create directory structure for all 108 feature-gated modules
 * Organized by category as defined in IMPLEMENTATION_PLAN.md
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = __dirname;

// Directory structure for all 108 modules
const directories = [
  // Category 1: KAIROS - Persistent & Autonomous Operations (~15 modules)
  'src/kairos',
  'src/kairos/modes',
  'src/kairos/heartbeat',
  'src/kairos/autonomy',
  'src/tools/SleepTool',
  'src/tools/SendUserFileTool',
  'src/tools/PushNotificationTool',
  'src/tools/SubscribePRTool',
  'src/tools/BriefTool',
  'src/services/notifications',
  'src/services/webhooks',
  'src/services/autonomy',

  // Category 2: Multi-Agent Orchestration (~20 modules)
  'src/coordinator',
  'src/coordinator/core',
  'src/coordinator/workers',
  'src/coordinator/messaging',
  'src/coordinator/state',
  'src/coordinator/monitoring',
  'src/coordinator/ui',
  'src/tools/ForkSubagentTool',
  'src/tools/TeamCreateTool',
  'src/tools/TeamDeleteTool',
  'src/tools/TeamMembersManageTool',
  'src/tools/TeamStateShareTool',
  'src/services/orchestration',
  'src/services/coordination',
  'src/services/messageQueue',
  'src/services/deadlockDetection',
  'src/services/resourceAllocation',

  // Category 3: Deep Planning & Web Capabilities (~18 modules)
  'src/tools/UltraplanTool',
  'src/tools/WebBrowserTool',
  'src/tools/MonitorTool',
  'src/services/planning',
  'src/services/deepThinking',
  'src/services/browser',
  'src/services/remoteRuntime',
  'src/vendor/playwright-wrapper',
  'src/vendor/ocr-engine',
  'src/monitoring/systemMetrics',
  'src/monitoring/processMonitor',
  'src/monitoring/alerts',
  'src/schemas/ultraplan',
  'src/schemas/planning',
  'src/agents/planningAgent',

  // Category 4: Interactive & Experimental Features (~25 modules)
  // Buddy System
  'src/buddy/database',
  'src/buddy/interactions',
  'src/buddy/rewards',
  'src/buddy/progression',
  'src/buddy/customization',
  'src/buddy/animations',
  'src/services/buddy',
  // Voice Mode
  'src/voice/audio',
  'src/voice/capture',
  'src/voice/processing',
  'src/voice/vad',
  'src/voice/codec',
  // History & Experimental
  'src/tools/HistorySnipTool',
  'src/tools/HistoryForceSnipTool',
  'src/services/historyManagement',
  'src/services/contextCompression',
  'src/utils/undercover',
  'src/utils/undercover/scrubbers',
  'src/utils/attribution',
  'src/services/goodnessClassifier',
  'src/commands/hidden',

  // Category 5: Infrastructure & Remote Integration (~18 modules)
  'src/bridge/remoteControl',
  'src/bridge/sessionSync',
  'src/bridge/fileTransfer',
  'src/services/cloudRuntime',
  'src/services/skillDiscovery',
  'src/services/skillRegistry',
  'src/services/ccrRuntime',
  'src/cloud/aws',
  'src/cloud/gcp',
  'src/cloud/azure',
  'src/integrations/github-enterprise',
  'src/integrations/jira',
  'src/integrations/slack-extended',

  // Internal Tools & Testing (~12 modules)
  'src/tools/OverflowTestTool',
  'src/tools/VerifyPlanExecutionTool',
  'src/tools/SuggestBackgroundPRTool',
  'src/tools/TungstenTool',
  'src/tools/TerminalCaptureTool',
  'src/tools/WorkflowTool',
  'src/tools/SnipTool',
  'src/tools/ListPeersTool',
  'src/tools/RemoteTriggerTool',
  'src/services/internal',
  'src/testing/overflow',
  'src/monitoring/tungsten',

  // Shared Infrastructure
  'src/types/kairos',
  'src/types/coordinator',
  'src/types/planning',
  'src/schemas/coordinator',
  'src/schemas/kairos',
  'src/migrations/kairos',
  'src/migrations/buddy',
  'src/migrations/coordinator',
  'src/tests/kairos',
  'src/tests/coordinator',
  'src/tests/planning',
];

// Create all directories
console.log('📁 Creating directory structure for 108 feature-gated modules...\n');

let created = 0;
let skipped = 0;

directories.forEach((dir) => {
  const fullPath = path.join(rootDir, dir);
  
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
    created++;
    console.log(`✅ Created: ${dir}`);
  } else {
    skipped++;
  }
});

console.log(`\n📊 Summary:`);
console.log(`   ✅ Created: ${created} directories`);
console.log(`   ⏭️  Already exist: ${skipped} directories`);
console.log(`\n✨ Directory structure ready for implementation!`);
console.log(`\nNext steps:`);
console.log(`  1. Run: npm install @anthropic-ai/sdk`);
console.log(`  2. Run: npm run check`);
console.log(`  3. Run: npm run build`);
console.log(`  4. Begin Phase 1: KAIROS implementation`);
