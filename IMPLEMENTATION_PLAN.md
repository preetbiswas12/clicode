# Implementation Plan: 108 Feature-Gated Modules for Claude Code v2.1.88

> Complete roadmap for implementing all missing modules in the decompiled source code.

---

## Executive Overview

**Goal**: Implement 108 feature-gated modules to unlock full Claude Code functionality.

**Current State**: Public build with modules stripped via dead code elimination.

**Total Effort**: ~450-550 hours (~11-14 weeks, 1 person)

**Risk**: High complexity, interdependencies, architecture decisions.

---

## Category 1: Persistent & Autonomous Operations (KAIROS) — Phase 1 Priority

**Effort**: ~80-100 hours | **Risk**: Medium | **Blockers**: None (foundational)

### 1.1 Core KAIROS Mode (~30 hours)

**What it does**: Background daemon that runs autonomously, observes user workflow, takes actions without asking.

**Modules to implement**:
```
src/kairos/
├── kairosMode.ts (50-100 lines) — Main mode activation
├── kairosLoop.ts (100-150 lines) — Heartbeat/tick loop
├── terminalFocusDetection.ts (50-100 lines) — Detect if terminal is focused
├── autonomyBiasEngine.ts (80-120 lines) — Decision logic ("bias toward action")
├── autonomousActionQueue.ts (100-150 lines) — Queue actions without user confirmation
└── kairosConfig.ts (50-80 lines) — Configuration constants
```

**Deliverables**:
- [ ] Activate KAIROS_MODE feature flag
- [ ] Implement heartbeat mechanism (ticks every 5-30 seconds)
- [ ] Wire terminal focus detection (using OS-level APIs)
- [ ] Build autonomy bias scoring system
- [ ] Create action queue for autonomous commits/pushes

**API Contract**:
```typescript
type KairosTickEvent = {
  terminalFocused: boolean;
  timeSinceLastAction: number;
  projectContext: string;
  pendingTasks: Task[];
  confidence: 0-1; // autonomy confidence score
};

type AutonomousAction = {
  type: 'commit' | 'push' | 'branch' | 'refactor' | 'plan';
  description: string;
  requiredApprovalLevel: 'none' | 'low' | 'medium' | 'high';
  rollbackable: boolean;
};
```

---

### 1.2 SleepTool (~15 hours)

**What it does**: Pause KAIROS between actions to avoid overload.

**Implementation**:
```typescript
// src/tools/SleepTool.ts
export class SleepTool implements Tool {
  async execute(input: { durationMs: number; reason?: string }) {
    // Pause KAIROS heartbeat for specified duration
    // Log reason to audit trail
    // Resume automatically or on user input
  }
}
```

**Feature Flag**: `KAIROS` / `PROACTIVE`

---

### 1.3 SendUserFileTool (~15 hours)

**What it does**: Proactively send files to user's current session/terminal.

**Implementation**:
```typescript
// src/tools/SendUserFileTool.ts
export class SendUserFileTool implements Tool {
  async execute(input: {
    filePath: string;
    format?: 'raw' | 'highlighted' | 'diff';
    actionRequired?: boolean; // Should user act on this?
  }) {
    // Push file content to user's terminal
    // Highlight important sections
    // Optional: block until user responds
  }
}
```

---

### 1.4 PushNotificationTool (~20 hours)

**What it does**: Send push notifications to user devices (phone, desktop).

**Implementation requirement**:
```typescript
// src/tools/PushNotificationTool.ts
export class PushNotificationTool implements Tool {
  async execute(input: {
    title: string;
    body: string;
    actionUrl?: string;
    priority: 'low' | 'normal' | 'high' | 'critical';
    deviceFilter?: 'all' | 'phone' | 'desktop';
  }) {
    // Integrate with FCM (Firebase Cloud Messaging)
    // or Apple Push Notification service
    // Track delivery & clicks
  }
}
```

**Dependencies**: 
- [ ] FCM account setup
- [ ] Device registration API
- [ ] Delivery tracking database

**Feature Flag**: `KAIROS_PUSH_NOTIFICATION`

---

### 1.5 SubscribePRTool (~20 hours)

**What it does**: Subscribe to GitHub PR webhooks to monitor changes automatically.

**Implementation**:
```typescript
// src/tools/SubscribePRTool.ts
export class SubscribePRTool implements Tool {
  async execute(input: {
    prUrl: string;
    events: ('opened' | 'updated' | 'commented' | 'approved' | 'merged')[];
    autoAction?: 'monitor' | 'comment' | 'suggest_changes';
  }) {
    // Register webhook with GitHub
    // Listen for events
    // Trigger KAIROS actions on events
    // Store subscription in database
  }
}
```

**Feature Flag**: `KAIROS_GITHUB_WEBHOOKS`

---

### 1.6 BriefTool (~15 hours)

**What it does**: Proactive status updates about what KAIROS has been doing.

**Implementation**:
```typescript
// src/tools/BriefTool.ts
export class BriefTool implements Tool {
  async execute(input: {
    includeMetrics?: boolean;
    format?: 'text' | 'json' | 'markdown';
    scope?: 'today' | 'week' | 'session';
  }) {
    // Generate summary of autonomous actions
    // Include: files modified, commits made, PRs reviewed
    // Show: time saved, issues resolved
    // Return: formatted brief
  }
}
```

**Feature Flag**: `KAIROS_BRIEF`

---

## Category 2: Advanced Multi-Agent Orchestration — Phase 2

**Effort**: ~120-150 hours | **Risk**: High | **Blockers**: KAIROS (Phase 1)

### 2.1 Coordinator Mode (~80 hours)

**What it does**: One "Coordinator" agent manages multiple parallel "worker" agents.

**Architecture**:
```
Coordinator Agent
├── Worker Agent 1 (task A)
├── Worker Agent 2 (task B)
├── Worker Agent 3 (task C)
└── Worker Agent N (task N)

Shared State: Project context, file changes, decision history
Message Bus: RabbitMQ or Redis Pub/Sub
```

**Modules to implement**:
```
src/coordinator/
├── coordinatorMode.ts (150-200 lines) — Main coordinator loop
├── workerPool.ts (100-150 lines) — Manage worker agents
├── sharedStateManager.ts (100-150 lines) — Sync state between agents
├── messageBus.ts (80-120 lines) — Inter-agent communication
├── deadlockDetection.ts (60-100 lines) — Prevent circular dependencies
├── resourceAllocator.ts (80-120 lines) — Allocate tokens/compute
├── failureRecovery.ts (60-100 lines) — Handle agent crashes
└── coordinatorUI.ts (100-150 lines) — Dashboard for monitoring
```

**Feature Flag**: `COORDINATOR_MODE`

**Dependencies**:
- [ ] Message queue setup (RabbitMQ or Redis)
- [ ] Shared database for state
- [ ] Agent telemetry collection
- [ ] Deadlock detection algorithms

---

### 2.2 FORK_SUBAGENT Mechanism (~30 hours)

**What it does**: Spawn isolated sub-agents for specific tasks via `/fork` command.

**Implementation**:
```typescript
// src/commands/forkCommand.ts
export class ForkSubagentCommand implements Command {
  async execute(input: {
    taskDescription: string;
    scope?: 'local' | 'isolated' | 'sandboxed';
    timeLimit?: number;
    resourceLimit?: 'minimal' | 'normal' | 'high';
  }) {
    // Spawn new agent in isolated context
    // Give explicit task parameters
    // Monitor execution
    // Return results to parent agent
    // Clean up isolated context
  }
}
```

**Isolation strategies**:
- Separate WebSocket connections
- Isolated file system sandboxes
- Rate-limited tool access
- Time-limited execution

---

### 2.3 Team Management Tools (~25 hours)

**What it does**: Create, manage, delete groups of agents working together.

**Tools to implement**:
```typescript
// src/tools/TeamCreateTool.ts
// src/tools/TeamDeleteTool.ts
// src/tools/TeamMembersManageTool.ts
// src/tools/TeamStateShareTool.ts

export class TeamCreateTool implements Tool {
  async execute(input: {
    teamName: string;
    members: AgentConfig[];
    sharedState?: Record<string, any>;
    communicationMode: 'broadcast' | 'mesh' | 'hub';
  }) {
    // Create team entry in database
    // Initialize shared state repository
    // Set up message routing
    // Return team ID
  }
}
```

---

## Category 3: Deep Planning & Web Capabilities — Phase 3

**Effort**: ~100-130 hours | **Risk**: High | **Blockers**: None (independent)

### 3.1 ULTRAPLAN System (~50 hours)

**What it does**: Offload complex planning to remote Opus 4.6 for deep thinking (up to 30 min).

**Architecture**:
```typescript
// src/tools/UltraplanTool.ts

interface UltraplanRequest {
  problem: string;
  context: ProjectContext;
  depth: 'shallow' | 'medium' | 'deep' | 'extreme'; // 5 min → 30 min
  budget?: number; // token budget
}

interface UltraplanResult {
  strategy: string;
  steps: PlanStep[];
  reasoning: string;
  confidence: 0-1;
  tokensUsed: number;
  timeSpent: number;
}
```

**Implementation details**:
- [ ] Remote cloud runtime orchestration
- [ ] Long-running request handling (30 min timeout)
- [ ] Token budget calculation
- [ ] Result streaming back to user
- [ ] Caching for similar problems
- [ ] Cost tracking & alerts

**Feature Flag**: `ULTRAPLAN`

---

### 3.2 WEB_BROWSER_TOOL (~40 hours)

**What it does**: Direct browser access from CLI (Playwright-based).

**Implementation**:
```typescript
// src/tools/WebBrowserTool.ts

export class WebBrowserTool implements Tool {
  async execute(input: {
    action: 'navigate' | 'click' | 'type' | 'screenshot' | 'query';
    url?: string;
    selector?: string;
    text?: string;
  }) {
    // Launch Playwright browser
    // Support headless + headful modes
    // Screenshot capture with OCR
    // DOM interaction
    // Cookie/session management
  }
}
```

**Dependencies**:
- [ ] Playwright install & setup
- [ ] Screenshot storage (cloud or local)
- [ ] OCR for text extraction
- [ ] Cookie persistence database

**Feature Flag**: `WEB_BROWSER_TOOL` (codename: bagel)

---

### 3.3 MONITOR_TOOL (~25 hours)

**What it does**: Track system events to trigger agent behaviors.

**Implementation**:
```typescript
// src/tools/MonitorTool.ts

export class MonitorTool implements Tool {
  async execute(input: {
    resource: 'cpu' | 'memory' | 'disk' | 'network' | 'process';
    metric: string; // 'cpu-usage', 'memory-rss', etc.
    threshold: number;
    action: 'alert' | 'trigger-kairos' | 'log' | 'webhook';
    duration?: number; // How long to monitor
  }) {
    // Poll system metrics at 1-5 sec intervals
    // Compare against threshold
    // Trigger action on threshold breach
    // Historical storage in time-series DB
  }
}
```

---

## Category 4: Interactive & Experimental Features — Phase 4

**Effort**: ~120-150 hours | **Risk**: Medium | **Blockers**: KAIROS (some features)

### 4.1 BUDDY System (~60 hours)

**What it does**: Virtual pet companion with 18 species, stats system, rarity tiers.

**Already built**: UI rendering (src/buddy/)
**Missing**: Database persistence, interactions, rewards

**Database schema needed**:
```sql
CREATE TABLE buddy_pets (
  userId UUID PRIMARY KEY,
  species ENUM('duck', 'goose', 'blob', ..., 'chonk'),
  rarity ENUM('common', 'uncommon', 'rare', 'epic', 'legendary'),
  hat ENUM('crown', 'tophat', ...),
  stats JSONB { debugging, patience, chaos, wisdom, snark },
  level INT,
  experience INT,
  lastFed TIMESTAMP,
  happiness INT,
  hunger INT,
  createdAt TIMESTAMP,
  shiny BOOLEAN DEFAULT false
);

CREATE TABLE buddy_interactions (
  petId UUID,
  type ENUM('feed', 'pet', 'play', 'sleep', 'work'),
  timestamp TIMESTAMP,
  effectOnStats JSONB
);

CREATE TABLE buddy_rewards (
  petId UUID,
  rewardType ENUM('daily_bonus', 'task_complete', 'achievement'),
  amount INT,
  claimedAt TIMESTAMP
);
```

**Modules to implement**:
```
src/buddy/
├── buddyDatabase.ts (80-120 lines) — Persistent storage
├── buddyInteractions.ts (100-150 lines) — Feed, pet, play, etc.
├── buddyRewards.ts (60-100 lines) — Daily rewards, achievements
├── buddyStatProgression.ts (80-120 lines) — Level up, stat growth
├── buddyCustomization.ts (60-100 lines) — Hat/appearance changes
└── buddyAnimation.ts (100-150 lines) — ASCII animations
```

**Feature Flag**: `BUDDY_SYSTEM` (already partial in code)

---

### 4.2 VOICE_MODE (~40 hours)

**What it does**: Native voice-to-command interaction.

**Already built**: WebSocket connection to voice stream endpoint
**Missing**: Audio capture, VAD, audio normalization

**Modules to implement**:
```
src/voice/
├── audioCaptureWrapper.ts (60-100 lines) — Audio input from mic
├── voiceActivityDetection.ts (80-120 lines) — Detect silence/speech
├── audioNormalization.ts (60-100 lines) — Volume/format normalization
├── voiceStreamHandler.ts (100-150 lines) — WebSocket message handling
├── keybindingIntegration.ts (40-60 lines) — Hold-to-talk keybinding
└── latencyMonitoring.ts (50-80 lines) — Track RTT metrics
```

**Dependencies**:
- [ ] node-record-lpcm16 or similar audio capture library
- [ ] Web Audio API or similar for real-time processing
- [ ] Keybinding library that supports modifier+key combos

**Feature Flag**: `VOICE_MODE`, killswitched by `tengu_amber_quartz_disabled`

---

### 4.3 HISTORY_SNIP (~30 hours)

**What it does**: Compress conversation history for context management.

**Implementation**:
```typescript
// src/tools/HistorySnipTool.ts

export class HistorySnipTool implements Tool {
  async execute(input: {
    strategy: 'aggressive' | 'balanced' | 'conservative';
    targetTokens?: number;
    preserveRecent?: number; // Keep last N messages
  }) {
    // Analyze conversation history
    // Identify redundant/low-value messages
    // Summarize long contexts
    // Preserve critical information
    // Measure token reduction
  }
}
```

**Snipping strategies**:
- Remove duplicate questions/answers
- Summarize long tool outputs
- Compress repeated patterns
- Keep recent messages as-is

**Feature Flag**: `HISTORY_SNIP` (command: `/force-snip`)

---

### 4.4 Undercover Mode Enhancement (~20 hours)

**What's already built**: Basic implementation (src/utils/undercover.ts)
**Missing**: Testing, edge cases, bypass prevention

**Modules to enhance**:
```typescript
// src/utils/undercover/
├── undercoverPrompts.ts — Language-based attribute stripping
├── commitMessageScrubber.ts — Remove model references
├── prDescriptionScrubber.ts — Remove Anthropic details
├── attributionMasking.ts — Hide AI authorship
└── undercoverTesting.ts — Test suite for bypass prevention
```

---

## Category 5: Infrastructure & Remote Integration — Phase 5

**Effort**: ~80-100 hours | **Risk**: Medium-High | **Blockers**: Coordinator (some features)

### 5.1 BRIDGE_MODE (~40 hours)

**What it does**: Remote control and session management via Claude Web app.

**Architecture**:
```
Claude Web App
      ↓ (WebSocket/REST)
Claude Code CLI (BRIDGE_MODE)
      ↓ (local APIs)
File System, Terminal, Tools
```

**Modules to implement**:
```typescript
// src/bridge/
├── bridgeRemoteControl.ts — Accept commands from web app
├── bridgeSessionSync.ts — Sync session state bidirectionally
├── bridgeFileTransfer.ts — Stream files to/from web app
├── bridgeToolResult.ts — Send tool results to web app
└── bridgeKeepAlive.ts — Maintain connection health
```

**Feature Flag**: `BRIDGE_MODE`

---

### 5.2 CCR_REMOTE_SETUP (~25 hours)

**What it does**: Setup remote cloud container runtimes for computation.

**Use case**: Offload heavy computation to remote containers.

**Implementation**:
```typescript
// src/tools/CCRRemoteSetupTool.ts
// src/services/ccrRuntime.ts

export class CCRRemoteSetupTool implements Tool {
  async execute(input: {
    provider: 'aws' | 'gcp' | 'azure';
    containerImage: string;
    resources: { cpu: string; memory: string };
    environment?: Record<string, string>;
  }) {
    // Authenticate with cloud provider
    // Provision container instance
    // Set up SSH/API access
    // Return connection details
    // Enable execution in remote container
  }
}
```

**Dependencies**:
- [ ] AWS SDK / GCP SDK / Azure SDK
- [ ] Docker image registry access
- [ ] VPC/networking setup

---

### 5.3 EXPERIMENTAL_SKILL_SEARCH (~20 hours)

**What it does**: Remote discovery and pre-fetching of agent skills.

**Implementation**:
```typescript
// src/services/skillDiscovery.ts

interface SkillIndex {
  skillName: string;
  description: string;
  category: string;
  requiredTools: string[];
  estimatedExecutionTime: number;
  successRate: number;
  latestVersion: string;
  downloadUrl: string;
  hash: string; // For integrity verification
}

export class ExperimentalSkillSearch {
  async searchSkills(query: string): Promise<SkillIndex[]> {
    // Query remote skill catalog
    // Filter by relevance
    // Pre-fetch matching skills
    // Validate signatures
    // Return cached results
  }
}
```

---

## Implementation Priority & Dependencies

```
Phase 1 (Weeks 1-3): KAIROS Foundation [No blockers]
├── 1.1 Core KAIROS Mode
├── 1.2 SleepTool
├── 1.3 SendUserFileTool
├── 1.4 PushNotificationTool
├── 1.5 SubscribePRTool
└── 1.6 BriefTool

Phase 2 (Weeks 4-7): Multi-Agent [Blocked by: Phase 1 complete]
├── 2.1 Coordinator Mode
├── 2.2 FORK_SUBAGENT
└── 2.3 Team Management

Phase 3 (Weeks 8-10): Web & Planning [No blockers]
├── 3.1 ULTRAPLAN
├── 3.2 WEB_BROWSER_TOOL
└── 3.3 MONITOR_TOOL

Phase 4 (Weeks 11-13): Interactive [Some blocked by Phase 2]
├── 4.1 BUDDY System
├── 4.2 VOICE_MODE
├── 4.3 HISTORY_SNIP
└── 4.4 Undercover Enhancement

Phase 5 (Weeks 14+): Infrastructure [Blocked by: Phase 1, partially Phase 2]
├── 5.1 BRIDGE_MODE
├── 5.2 CCR_REMOTE_SETUP
└── 5.3 EXPERIMENTAL_SKILL_SEARCH
```

---

## Effort Summary

| Phase | Category | Hours | Risk | Status |
|-------|----------|-------|------|--------|
| 1 | KAIROS | 80-100 | Medium | Foundation |
| 2 | Multi-Agent | 120-150 | High | Complex |
| 3 | Web/Planning | 100-130 | High | Independent |
| 4 | Interactive | 120-150 | Medium | Partially blocked |
| 5 | Infrastructure | 80-100 | Medium-High | Integration |
| **TOTAL** | | **~500-630 hours** | **~8-10 weeks** | **[ICP]** |

---

## Next Steps

1. **Create directory structure** for all modules (done in parallel)
2. **Implement Phase 1** (KAIROS) — foundation for everything else
3. **Set up testing framework** for each phase
4. **Database migrations** for BUDDY, Dream Task, subscriptions
5. **Integration testing** between categories
6. **Documentation** for each module
7. **Security audit** before activation

**Ready to start Phase 1? Let me know!**

---

*Last Updated: April 2, 2026*
*Implementation Plan for Claude Code v2.1.88 Full Feature Unlock*
