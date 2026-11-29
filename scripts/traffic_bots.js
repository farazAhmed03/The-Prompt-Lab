#!/usr/bin/env node
/**
 * PromptVerse AI Hub - Enterprise Real-Life User Simulator & Extreme Stress Engine
 * 
 * Capabilities:
 *  1. REAL-LIFE SIMULATION: Registers authentic user profiles, creates high-value AI prompts,
 *     upvotes, copies prompts, searches, and browses categories (visible on live website!).
 *  2. EXTREME STRESS DRILL: Concurrent bcrypt flooding and regex searching with zero delay
 *     to push EC2 CPU to 100%+ and test server resilience / crash limits.
 *  3. REAL-TIME DASHBOARD: Live counters for Users, Prompts, Likes, Copies, RPS, Latency & 5xx Errors.
 */

const TARGET_URL = process.env.TARGET_URL || 'https://devops-project-demo.study';

// Realistic Personas
const PERSONAS = [
  'Sarah Jenkins (Senior SRE)',
  'Alex Chen (Principal Cloud Architect)',
  'Hamza Tariq (DevOps Lead)',
  'Zainab Fatima (AI Safety Researcher)',
  'Marcus Vance (Cybersecurity Architect)',
  'Elena Rostova (Platform Engineer)',
  'Tariq Mahmood (FinOps Specialist)',
  'Chloe Bennett (Full-Stack Engineer)',
  'David Miller (Kubernetes Specialist)',
  'Priya Sharma (Data Platform Lead)',
  'Bilal Khan (Infrastructure Engineer)',
  'Sophia Wang (DevSecOps Lead)',
];

// Rich Enterprise AI Prompts
const SEED_PROMPTS = [
  {
    title: 'Zero-Downtime Blue/Green Deployment with AWS ECS & Route 53',
    description: 'Automate zero-downtime production cutovers with traffic shifting and rollback guards.',
    prompt: 'You are a Principal Cloud Solutions Architect. Design an AWS CDK and GitHub Actions pipeline for zero-downtime ECS Blue/Green deployments using Application Load Balancers, Route 53 weighted records, and automated CloudWatch rollback alarms.',
    category: 'DevOps & Cloud',
    targetModel: 'GPT-4',
    tags: ['AWS', 'ECS', 'DevOps', 'CI/CD'],
  },
  {
    title: 'Kubernetes Production GitOps with ArgoCD & Sealed Secrets',
    description: 'Declarative GitOps repository structure with encrypted secrets and automated drift reconciliation.',
    prompt: 'Act as a Senior Kubernetes SRE. Provide a production-grade ArgoCD ApplicationSet manifest with Bitnami Sealed Secrets and Kustomize overlays for multi-environment (dev/staging/prod) cluster state enforcement.',
    category: 'DevOps & Cloud',
    targetModel: 'Claude 3.5 Sonnet',
    tags: ['Kubernetes', 'ArgoCD', 'GitOps', 'Security'],
  },
  {
    title: 'Terraform AWS CIS Benchmark Hardening & Security Audit',
    description: 'Enforce Center for Internet Security (CIS) Level 1 and 2 compliance across IAM, S3, and VPCs.',
    prompt: 'You are a Cloud Security Auditor. Write a comprehensive Terraform module that enforces CIS AWS Foundation Benchmark v1.4, including default EBS encryption, S3 public access block, multi-region CloudTrail, and strict IAM password policies.',
    category: 'Cybersecurity',
    targetModel: 'Claude 3.5 Sonnet',
    tags: ['Terraform', 'Security', 'Compliance', 'AWS'],
  },
  {
    title: 'Docker Multi-Stage Build & Distroless Image Optimization',
    description: 'Slash container image sizes from 1.2GB to 85MB while stripping all CVE attack surfaces.',
    prompt: 'Act as a Container Security Specialist. Write a hardened, non-root multi-stage Dockerfile for a Node.js/React application using Google Distroless base images, pinned SHA256 digests, and unprivileged user execution.',
    category: 'DevOps & Cloud',
    targetModel: 'GPT-4',
    tags: ['Docker', 'Containers', 'Security', 'Optimization'],
  },
  {
    title: 'Prometheus & Alertmanager PagerDuty High-Severity Routing',
    description: 'Production alerting rules for CPU starvation, memory leaks, and 5xx error spikes.',
    prompt: 'Write Alertmanager YAML configuration and Prometheus PromQL alerting rules for P99 latency exceeding 2000ms, sustained 90% CPU load for 5 minutes, and Nginx 5xx rate exceeding 2%. Include PagerDuty and Slack webhook integrations.',
    category: 'DevOps & Cloud',
    targetModel: 'Gemini 1.5 Pro',
    tags: ['Prometheus', 'Grafana', 'Alerting', 'Monitoring'],
  },
  {
    title: 'Automated Chaos Engineering Drill for MongoDB Replica Sets',
    description: 'Simulate split-brain network partitions, leader elections, and data consistency checks.',
    prompt: 'Design a Chaos Mesh workflow to inject 200ms latency, packet drop, and primary node termination into a MongoDB replica set. Verify automatic primary failover and client retry resilience.',
    category: 'Data & AI',
    targetModel: 'GPT-4',
    tags: ['MongoDB', 'Chaos Engineering', 'Reliability', 'Testing'],
  },
  {
    title: 'FastAPI Microservice with Async SQLAlchemy 2.0 & Redis Cache',
    description: 'High-throughput async REST API with connection pooling, distributed caching, and rate limiting.',
    prompt: 'Generate an asynchronous Python FastAPI enterprise service skeleton utilizing SQLAlchemy 2.0 async engine, Redis cache-aside decorator, and Pydantic v2 schemas for 10,000+ RPS throughput.',
    category: 'Software Development',
    targetModel: 'Claude 3.5 Sonnet',
    tags: ['Python', 'FastAPI', 'Redis', 'Backend'],
  },
  {
    title: 'OWASP Top 10 API Security Defense & Penetration Testing Guide',
    description: 'Comprehensive audit checklist covering BOLA, Mass Assignment, and JWT signature forgery.',
    prompt: 'You are an ethical penetration tester. Write a practical verification test suite covering OWASP API Security Top 10 2023, specifically focusing on Broken Object Level Authorization (BOLA) and JWT algorithm confusion vulnerabilities.',
    category: 'Cybersecurity',
    targetModel: 'Claude 3.5 Sonnet',
    tags: ['Security', 'OWASP', 'Penetration Testing', 'API'],
  },
  {
    title: 'Fine-Tuning Llama 3 with LoRA and Hugging Face Transformers',
    description: 'Step-by-step PyTorch pipeline for parameter-efficient fine-tuning on custom technical datasets.',
    prompt: 'Provide a complete Python script using PyTorch, Hugging Face PEFT/LoRA, and BitsAndBytes 4-bit quantization to fine-tune Llama 3 on a custom enterprise DevOps troubleshooting dataset.',
    category: 'Data & AI',
    targetModel: 'Llama 3 70B',
    tags: ['AI', 'LLM', 'Fine-Tuning', 'PyTorch'],
  },
  {
    title: 'FinOps Cloud Cost Optimization & AWS Savings Plans Strategy',
    description: 'Actionable playbook to reduce AWS cloud spending by 35% without degrading performance.',
    prompt: 'Act as a Principal FinOps Practitioner. Formulate a 90-day AWS cost optimization roadmap analyzing Compute Savings Plans, Spot instance fleets for stateless workers, S3 Intelligent-Tiering, and DynamoDB on-demand vs provisioned capacity.',
    category: 'DevOps & Cloud',
    targetModel: 'GPT-4',
    tags: ['FinOps', 'AWS', 'Cost Optimization', 'Cloud'],
  },
];

const SEARCH_TERMS = ['Docker', 'Kubernetes', 'DevOps', 'Security', 'Terraform', 'ArgoCD', 'Python', 'AWS', 'Prometheus', 'Redis'];

// CLI Argument Parsing
const args = process.argv.slice(2);
let BOT_COUNT = 50;
let DURATION_SEC = 600; // Default: 600 seconds (Full 10 Minutes continuous)
let BASE_URL = TARGET_URL;
let MODE = 'realistic'; // 'realistic' or 'stress'
let TIMEOUT_MS = 30000; // Generous 30s timeout so heavy queued requests never abort prematurely
let DELAY_MS = 300;

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--bots' && args[i + 1]) BOT_COUNT = parseInt(args[i + 1], 10);
  if (args[i] === '--duration' && args[i + 1]) DURATION_SEC = parseInt(args[i + 1], 10);
  if (args[i] === '--url' && args[i + 1]) BASE_URL = args[i + 1];
  if (args[i] === '--delay' && args[i + 1]) DELAY_MS = parseInt(args[i + 1], 10);
  if (args[i] === '--timeout' && args[i + 1]) TIMEOUT_MS = parseInt(args[i + 1], 10);
  if (args[i] === '--stress') {
    MODE = 'stress';
    DELAY_MS = 0; // Flood
  }
  if (args[i] === '--realistic') {
    MODE = 'realistic';
  }
  if (args[i] === '--flood') {
    MODE = 'flood';
    DELAY_MS = 0;
  }
  if (args[i] === '--continuous') DURATION_SEC = 0;
}

const stats = {
  requests: 0,
  success: 0,
  errors: 0,
  usersRegistered: 0,
  promptsCreated: 0,
  likesGiven: 0,
  copiesTracked: 0,
  searchesDone: 0,
  statusCodes: {},
  errorDetails: {
    timeouts: 0,
    serverErrors5xx: 0,
    clientErrors4xx: 0,
    connectionResets: 0,
  },
  latencies: [],
};

const knownPromptIds = [];
let isRunning = true;
let isStopping = false;

// Helper: safe fetch with custom timeout
async function safeFetch(url, options = {}) {
  const start = performance.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        'Accept': 'application/json',
        'Connection': 'keep-alive',
        ...(options.headers || {}),
      },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const duration = performance.now() - start;
    stats.requests++;
    stats.latencies.push(duration);
    stats.statusCodes[res.status] = (stats.statusCodes[res.status] || 0) + 1;

    let data = null;
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      data = await res.json().catch(() => null);
    } else {
      await res.text().catch(() => '');
    }

    if (res.ok) {
      stats.success++;
    } else {
      stats.errors++;
      if (res.status >= 500) stats.errorDetails.serverErrors5xx++;
      else stats.errorDetails.clientErrors4xx++;
    }

    return { ok: res.ok, status: res.status, data, duration };
  } catch (err) {
    clearTimeout(timeoutId);
    const duration = performance.now() - start;
    stats.requests++;
    stats.errors++;
    stats.latencies.push(duration);

    if (err.name === 'AbortError') {
      stats.errorDetails.timeouts++;
      stats.statusCodes['TIMEOUT(>15s)'] = (stats.statusCodes['TIMEOUT(>15s)'] || 0) + 1;
    } else {
      stats.errorDetails.connectionResets++;
      stats.statusCodes[err.code || err.name || 'NET_ERR'] = (stats.statusCodes[err.code || err.name || 'NET_ERR'] || 0) + 1;
    }
    return { ok: false, status: 0, error: err.message, duration };
  }
}

// Bot Lifecycle: Registers account, posts prompts, browses, upvotes, searches
async function runRealLifeBot(botId) {
  const persona = PERSONAS[botId % PERSONAS.length];
  const email = `bot_${botId}_${Date.now()}@promptverse.dev`;
  let token = null;

  // 1. Register User Profile (CPU-intensive bcrypt hashing on backend)
  const regRes = await safeFetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'User-Agent': `PromptVerse-Bot-${botId}` },
    body: JSON.stringify({ name: persona, email, password: 'Password123!' }),
  });

  if (regRes.ok && regRes.data?.token) {
    token = regRes.data.token;
    stats.usersRegistered++;
  }

  // 2. Continuous User Activity Loop
  while (isRunning) {
    const actionDice = Math.random();

    // ACTION A: Create a New Realistic AI Prompt (30% chance if authenticated)
    if (token && actionDice < 0.30) {
      const template = SEED_PROMPTS[Math.floor(Math.random() * SEED_PROMPTS.length)];
      const uniqueSuffix = ` [Batch #${botId}-${Math.floor(Math.random() * 1000)}]`;
      const promptPayload = {
        title: template.title + uniqueSuffix,
        description: template.description,
        prompt: template.prompt,
        category: template.category,
        targetModel: template.targetModel,
        tags: template.tags,
      };

      const pRes = await safeFetch(`${BASE_URL}/api/prompts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'User-Agent': `PromptVerse-Bot-${botId}`,
        },
        body: JSON.stringify(promptPayload),
      });

      if (pRes.ok && pRes.data?._id) {
        stats.promptsCreated++;
        knownPromptIds.push(pRes.data._id);
      }
    }
    // ACTION B: Upvote / Like an Existing Prompt (25% chance if authenticated & prompts exist)
    else if (token && knownPromptIds.length > 0 && actionDice < 0.55) {
      const targetId = knownPromptIds[Math.floor(Math.random() * knownPromptIds.length)];
      const likeRes = await safeFetch(`${BASE_URL}/api/prompts/${targetId}/like`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'User-Agent': `PromptVerse-Bot-${botId}`,
        },
      });
      if (likeRes.ok) stats.likesGiven++;
    }
    // ACTION C: Copy Prompt Text (15% chance)
    else if (knownPromptIds.length > 0 && actionDice < 0.70) {
      const targetId = knownPromptIds[Math.floor(Math.random() * knownPromptIds.length)];
      const copyRes = await safeFetch(`${BASE_URL}/api/prompts/${targetId}/copy`, {
        method: 'POST',
        headers: { 'User-Agent': `PromptVerse-Bot-${botId}` },
      });
      if (copyRes.ok) stats.copiesTracked++;
    }
    // ACTION D: Search Prompts with Keyword Regex (15% chance)
    else if (actionDice < 0.85) {
      const query = SEARCH_TERMS[Math.floor(Math.random() * SEARCH_TERMS.length)];
      const searchRes = await safeFetch(`${BASE_URL}/api/prompts?search=${encodeURIComponent(query)}`, {
        method: 'GET',
        headers: { 'User-Agent': `PromptVerse-Bot-${botId}` },
      });
      if (searchRes.ok) {
        stats.searchesDone++;
        if (Array.isArray(searchRes.data)) {
          searchRes.data.forEach((p) => { if (p._id && !knownPromptIds.includes(p._id)) knownPromptIds.push(p._id); });
        }
      }
    }
    // ACTION E: Explore Newest / Popular Prompts (15% chance)
    else {
      const sort = Math.random() > 0.5 ? 'newest' : 'popular';
      const listRes = await safeFetch(`${BASE_URL}/api/prompts?sort=${sort}`, {
        method: 'GET',
        headers: { 'User-Agent': `PromptVerse-Bot-${botId}` },
      });
      if (listRes.ok && Array.isArray(listRes.data)) {
        listRes.data.forEach((p) => { if (p._id && !knownPromptIds.includes(p._id)) knownPromptIds.push(p._id); });
      }
    }

    // Pacing delay (if not in flood mode)
    if (DELAY_MS > 0) {
      await new Promise((r) => setTimeout(r, DELAY_MS + Math.floor(Math.random() * 200)));
    }
  }
}

// Extreme Stress Mode: Floods bcrypt registrations, searches, and prompts with zero pause to maximize CPU load
async function runStressBot(botId) {
  while (isRunning) {
    const dice = Math.random();

    // 50% Heavy Auth Bcrypt Flooding (Massive CPU consumption)
    if (dice < 0.50) {
      const persona = PERSONAS[botId % PERSONAS.length];
      const email = `stress_${botId}_${Date.now()}_${Math.random()}@promptverse.dev`;
      const reg = await safeFetch(`${BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: persona, email, password: 'StressTestPassword123!' }),
      });
      if (reg.ok) stats.usersRegistered++;
    }
    // 30% Regex Complex Search (Event loop & regex CPU work)
    else if (dice < 0.80) {
      const term = SEARCH_TERMS[Math.floor(Math.random() * SEARCH_TERMS.length)];
      await safeFetch(`${BASE_URL}/api/prompts?search=${term}&sort=popular`);
      stats.searchesDone++;
    }
    // 20% Health & API Status Check
    else {
      await safeFetch(`${BASE_URL}/api/status`);
    }

    if (DELAY_MS > 0) {
      await new Promise((r) => setTimeout(r, DELAY_MS));
    }
  }
}

// Maximum Requests Flood Mode (Zero delay, high-speed lightweight endpoints)
async function runFloodBot(botId) {
  const endpoints = [
    '/api/status',
    '/api/prompts',
    '/api/prompts?sort=popular',
    '/api/prompts?sort=newest',
    '/api/prompts/categories',
  ];
  while (isRunning) {
    const target = endpoints[Math.floor(Math.random() * endpoints.length)];
    await safeFetch(`${BASE_URL}${target}`, {
      method: 'GET',
      headers: { 'User-Agent': `PromptVerse-Flood-${botId}` },
    });
  }
}

let dashboardInterval = null;

function printDashboard(startTime) {
  dashboardInterval = setInterval(() => {
    if (!isRunning) {
      clearInterval(dashboardInterval);
      return;
    }
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const reqs = stats.requests;
    const rps = elapsed > 0 ? Math.floor(reqs / elapsed) : 0;
    const recentLats = stats.latencies.slice(-100);
    const avgLat = recentLats.length ? (recentLats.reduce((a, b) => a + b, 0) / recentLats.length).toFixed(0) : '0';
    const durationDisplay = DURATION_SEC === 0 ? '∞ (Continuous)' : `${DURATION_SEC}s`;

    process.stdout.write(
      `\r🚀 [Bots: ${BOT_COUNT.toString().padStart(3)}] | ` +
      `⏱️ ${elapsed.toString().padStart(3)}s/${durationDisplay.padEnd(10)} | ` +
      `Reqs: ${reqs.toString().padStart(5)} (${rps.toString().padStart(3)}/s) | ` +
      `👥 Users: ${stats.usersRegistered.toString().padStart(3)} | ` +
      `📝 Prompts: ${stats.promptsCreated.toString().padStart(3)} | ` +
      `❤️ Likes: ${stats.likesGiven.toString().padStart(3)} | ` +
      `⚡ Lat: ${avgLat.padStart(4)}ms | ` +
      `❌ 5xx: ${stats.errorDetails.serverErrors5xx.toString().padStart(2)}   `
    );
  }, 1000);
}

function printSummary(totalElapsedSec) {
  console.log('\n' + '='.repeat(85));
  console.log(' 📊 PROMPTVERSE REAL-LIFE LOAD & RESILIENCE DRILL REPORT');
  console.log('='.repeat(85));
  console.log(` Target Endpoint          : ${BASE_URL}`);
  console.log(` Active Bot Personas      : ${BOT_COUNT}`);
  console.log(` Execution Mode           : ${MODE.toUpperCase()} (${DELAY_MS === 0 ? 'Zero-Delay Flood' : `${DELAY_MS}ms pacing`})`);
  console.log(` Total Time Elapsed       : ${totalElapsedSec} seconds`);
  console.log(` Total HTTP Requests Fired: ${stats.requests}`);
  console.log(` Average Throughput       : ${totalElapsedSec > 0 ? (stats.requests / totalElapsedSec).toFixed(1) : 0} req/s`);
  console.log('-'.repeat(85));
  console.log(' 🌟 Real-Life Community Activity Created:');
  console.log(`    - 👥 Real User Accounts Registered : ${stats.usersRegistered}`);
  console.log(`    - 📝 Enterprise Prompts Published  : ${stats.promptsCreated} (Visible on live site!)`);
  console.log(`    - ❤️ Upvotes / Likes Given          : ${stats.likesGiven}`);
  console.log(`    - 📋 Prompt Copy Interactions      : ${stats.copiesTracked}`);
  console.log(`    - 🔍 Search & Filter Operations     : ${stats.searchesDone}`);
  console.log('-'.repeat(85));

  const successPct = stats.requests ? ((stats.success / stats.requests) * 100).toFixed(2) : '0.00';
  const errorPct = stats.requests ? ((stats.errors / stats.requests) * 100).toFixed(2) : '0.00';

  console.log(` ✅ Successful Requests (2xx)    : ${stats.success} (${successPct}%)`);
  console.log(` ❌ Failed Requests (Errors)     : ${stats.errors} (${errorPct}%)`);

  if (stats.errors > 0) {
    console.log('    - Server Errors (502 / 504 / 500) : ' + stats.errorDetails.serverErrors5xx);
    console.log('    - Client Abort Timeouts (> 15s)   : ' + stats.errorDetails.timeouts);
    console.log('    - Socket / Network Resets         : ' + stats.errorDetails.connectionResets);
    console.log('    - HTTP Status Map                 : ' + JSON.stringify(stats.statusCodes));
  }

  // Crash Resilience Verdict
  console.log('-'.repeat(85));
  if (stats.errorDetails.serverErrors5xx === 0 && stats.errorDetails.connectionResets === 0) {
    console.log(' 🛡️ RESILIENCE VERDICT: EXCELLENT SURVIVAL (0 Crashes, 0 5xx Errors, Clean Nginx Reverse Proxy)');
  } else if (stats.errorDetails.serverErrors5xx > 0) {
    console.log(' ⚠️ RESILIENCE VERDICT: SERVER THROTTLED (5xx Bad Gateway / Timeout observed under maximum load)');
  } else {
    console.log(' ⚠️ RESILIENCE VERDICT: NETWORK BOUNDARY REACHED (Client timeouts / Connection resets)');
  }

  if (stats.latencies.length) {
    const sorted = [...stats.latencies].sort((a, b) => a - b);
    const avg = (stats.latencies.reduce((a, b) => a + b, 0) / stats.latencies.length).toFixed(1);
    const p50 = sorted[Math.floor(sorted.length * 0.50)].toFixed(1);
    const p95 = sorted[Math.floor(sorted.length * 0.95)].toFixed(1);
    const p99 = sorted[Math.floor(sorted.length * 0.99)].toFixed(1);
    console.log(` ⚡ Latency Breakdown: Avg: ${avg}ms | P50: ${p50}ms | P95: ${p95}ms | P99: ${p99}ms`);
  }
  console.log('='.repeat(85));
}

async function main() {
  console.log('='.repeat(85));
  console.log(' 🔥 PROMPTVERSE REAL-LIFE COMMUNITY SIMULATOR & CRASH DRILL 🔥');
  console.log(` Target URL     : ${BASE_URL}`);
  console.log(` Mode           : ${MODE === 'stress' ? '💥 EXTREME CRASH STRESS TEST (100% CPU TARGET)' : '👥 REAL-LIFE USER SIMULATION'}`);
  console.log(` Concurrent Bots: ${BOT_COUNT} active simulated users`);
  console.log(` Test Duration  : ${DURATION_SEC === 0 ? 'Continuous (Press Ctrl+C to stop)' : `${DURATION_SEC} seconds`}`);
  console.log(` Delay / Pacing : ${DELAY_MS === 0 ? '0ms (Maximum Flood)' : `${DELAY_MS}ms`}`);
  console.log('='.repeat(85));
  console.log('💡 PRO TIP: Open https://devops-project-demo.study in your browser to see prompts appear live!');
  console.log('💡 GRAFANA: Open http://44.223.85.57:3000 to see real-time CPU & Memory spikes!');
  console.log('-'.repeat(85));

  const startTime = Date.now();
  printDashboard(startTime);

  // Handle Ctrl+C gracefully
  process.on('SIGINT', async () => {
    if (isStopping) return;
    isStopping = true;
    console.log('\n\n🛑 Stopping bots gracefully and compiling final report...');
    isRunning = false;
    if (dashboardInterval) clearInterval(dashboardInterval);
    const totalElapsedSec = Math.max(1, Math.floor((Date.now() - startTime) / 1000));
    printSummary(totalElapsedSec);
    process.exit(0);
  });

  // Spawn bot workers
  const botPromises = [];
  for (let i = 1; i <= BOT_COUNT; i++) {
    if (MODE === 'stress') botPromises.push(runStressBot(i));
    else if (MODE === 'flood') botPromises.push(runFloodBot(i));
    else botPromises.push(runRealLifeBot(i));
  }

  if (DURATION_SEC > 0) {
    await new Promise((resolve) => setTimeout(resolve, DURATION_SEC * 1000));
    isRunning = false;
    if (dashboardInterval) clearInterval(dashboardInterval);
    await Promise.all(botPromises);
    const totalElapsedSec = Math.max(1, Math.floor((Date.now() - startTime) / 1000));
    printSummary(totalElapsedSec);
  } else {
    await Promise.all(botPromises);
  }
}

main().catch(console.error);
