#!/usr/bin/env node
/**
 * PromptVerse AI Hub - Enterprise Concurrent Traffic & Load Generator
 * Simulates 50-300+ real-world concurrent user bots interacting with the platform.
 * Built with native Node.js (v18+) async fetch - Zero external dependencies needed!
 */

const TARGET_URL = process.env.TARGET_URL || 'https://devops-project-demo.study';
const SEARCH_TERMS = ['Docker', 'Kubernetes', 'DevOps', 'CI/CD', 'Security', 'Python', 'Terraform', 'React', 'AWS', 'Nginx'];
const CATEGORIES = ['Software Development', 'DevOps & Cloud', 'Data & AI', 'Cybersecurity', 'Writing & Content'];

// Parse CLI Arguments
const args = process.argv.slice(2);
let BOT_COUNT = 50;
let DURATION_SEC = 300; // Default: 300 seconds (5 minutes)
let BASE_URL = TARGET_URL;
let IS_FLOOD = false;
let DELAY_MS = 0; // Default zero delay for maximum requests
let TIMEOUT_MS = 15000; // 15 seconds timeout to prevent premature abort under high concurrency

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--bots' && args[i + 1]) BOT_COUNT = parseInt(args[i + 1], 10);
  if (args[i] === '--duration' && args[i + 1]) DURATION_SEC = parseInt(args[i + 1], 10);
  if (args[i] === '--url' && args[i + 1]) BASE_URL = args[i + 1];
  if (args[i] === '--delay' && args[i + 1]) DELAY_MS = parseInt(args[i + 1], 10);
  if (args[i] === '--timeout' && args[i + 1]) TIMEOUT_MS = parseInt(args[i + 1], 10);
  if (args[i] === '--flood') IS_FLOOD = true;
  if (args[i] === '--continuous') DURATION_SEC = 0; // Infinite continuous mode
}

const stats = {
  requests: 0,
  success: 0,
  errors: 0,
  statusCodes: {},
  errorDetails: {
    timeouts: 0,
    connectionResets: 0,
    httpErrors: 0,
  },
  latencies: [],
};

let isRunning = true;
let isStopping = false;

async function executeRandomAction(botId) {
  const endpoints = [
    '/api/status',
    '/api/prompts',
    `/api/prompts?search=${SEARCH_TERMS[Math.floor(Math.random() * SEARCH_TERMS.length)]}`,
    `/api/prompts?category=${encodeURIComponent(CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)])}`,
    '/api/prompts?sort=popular',
    '/api/prompts?sort=newest',
  ];

  const targetPath = endpoints[Math.floor(Math.random() * endpoints.length)];
  const fullUrl = `${BASE_URL}${targetPath}`;

  const start = performance.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(fullUrl, {
      method: 'GET',
      headers: {
        'User-Agent': `PromptVerse-Bot-${botId}/1.0`,
        'Accept': 'application/json',
        'Connection': 'keep-alive',
      },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    await res.text(); // Consume response body
    const duration = performance.now() - start;

    stats.requests++;
    stats.statusCodes[res.status] = (stats.statusCodes[res.status] || 0) + 1;

    if (res.ok) {
      stats.success++;
    } else {
      stats.errors++;
      stats.errorDetails.httpErrors++;
    }
    stats.latencies.push(duration);
  } catch (err) {
    clearTimeout(timeoutId);
    const duration = performance.now() - start;
    stats.requests++;
    stats.errors++;
    stats.latencies.push(duration);

    if (err.name === 'AbortError') {
      stats.errorDetails.timeouts++;
      stats.statusCodes['TIMEOUT(>15s)'] = (stats.statusCodes['TIMEOUT(>15s)'] || 0) + 1;
    } else if (err.code === 'ECONNRESET' || err.code === 'UND_ERR_CONNECT_TIMEOUT') {
      stats.errorDetails.connectionResets++;
      stats.statusCodes[err.code || 'CONN_RESET'] = (stats.statusCodes[err.code || 'CONN_RESET'] || 0) + 1;
    } else {
      stats.errorDetails.httpErrors++;
      stats.statusCodes[err.name || 'ERR'] = (stats.statusCodes[err.name || 'ERR'] || 0) + 1;
    }
  }
}

async function runBot(botId) {
  while (isRunning) {
    await executeRandomAction(botId);
    if (!IS_FLOOD && DELAY_MS > 0) {
      await new Promise((r) => setTimeout(r, DELAY_MS));
    }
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
    const succ = stats.success;
    const errs = stats.errors;
    const recentLats = stats.latencies.slice(-100);
    const avgLat = recentLats.length ? (recentLats.reduce((a, b) => a + b, 0) / recentLats.length).toFixed(1) : '0';
    const rps = elapsed > 0 ? Math.floor(reqs / elapsed) : 0;
    const durationDisplay = DURATION_SEC === 0 ? '∞ (Continuous)' : `${DURATION_SEC}s`;

    process.stdout.write(
      `\r🚀 [Bots: ${BOT_COUNT.toString().padStart(3)}] | ` +
      `⏱️  ${elapsed.toString().padStart(3)}s/${durationDisplay.padEnd(12)} | ` +
      `Reqs: ${reqs.toString().padStart(6)} (${rps.toString().padStart(3)} req/s) | ` +
      `✅ 200 OK: ${succ.toString().padStart(6)} | ` +
      `❌ Errors: ${errs.toString().padStart(4)} | ` +
      `⚡ Latency: ${avgLat.padStart(6)}ms   `
    );
  }, 1000);
}

function printSummary(totalElapsedSec) {
  console.log('\n' + '='.repeat(80));
  console.log(' 📊 FINAL LOAD TEST & BOT PERFORMANCE REPORT');
  console.log('='.repeat(80));
  console.log(` Target Endpoint       : ${BASE_URL}`);
  console.log(` Total Active Bots     : ${BOT_COUNT}`);
  console.log(` Total Time Elapsed    : ${totalElapsedSec} seconds`);
  console.log(` Total Requests Fired  : ${stats.requests}`);
  console.log(` Overall Throughput    : ${totalElapsedSec > 0 ? (stats.requests / totalElapsedSec).toFixed(1) : 0} req/s`);

  const successPct = stats.requests ? ((stats.success / stats.requests) * 100).toFixed(2) : '0.00';
  const errorPct = stats.requests ? ((stats.errors / stats.requests) * 100).toFixed(2) : '0.00';

  console.log(` ✅ Successful (2xx)   : ${stats.success} (${successPct}%)`);
  console.log(` ❌ Failed Requests    : ${stats.errors} (${errorPct}%)`);

  if (stats.errors > 0) {
    console.log('-'.repeat(80));
    console.log(' 🔍 Failure Breakdown:');
    console.log(`    - Timeouts (> ${TIMEOUT_MS / 1000}s) : ${stats.errorDetails.timeouts}`);
    console.log(`    - Connection Drops   : ${stats.errorDetails.connectionResets}`);
    console.log(`    - HTTP Errors (4xx/5xx): ${stats.errorDetails.httpErrors}`);
    console.log('    - Status Code Map    :', JSON.stringify(stats.statusCodes));
  }

  if (stats.latencies.length) {
    const avg = (stats.latencies.reduce((a, b) => a + b, 0) / stats.latencies.length).toFixed(1);
    const sorted = [...stats.latencies].sort((a, b) => a - b);
    const p50 = sorted[Math.floor(sorted.length * 0.50)].toFixed(1);
    const p95 = sorted[Math.floor(sorted.length * 0.95)].toFixed(1);
    const p99 = sorted[Math.floor(sorted.length * 0.99)].toFixed(1);
    const min = Math.min(...stats.latencies).toFixed(1);
    const max = Math.max(...stats.latencies).toFixed(1);

    console.log('-'.repeat(80));
    console.log(' ⚡ Latency Metrics:');
    console.log(`    - Min / Max Latency  : ${min}ms / ${max}ms`);
    console.log(`    - Average Latency    : ${avg}ms`);
    console.log(`    - P50 (Median)       : ${p50}ms`);
    console.log(`    - P95 Tail Latency   : ${p95}ms`);
    console.log(`    - P99 Tail Latency   : ${p99}ms`);
  }
  console.log('='.repeat(80));
}

async function main() {
  console.log('='.repeat(80));
  console.log(' 🔥 PROMPTVERSE 50-300+ USER ENTERPRISE LOAD GENERATOR 🔥');
  console.log(` Target URL     : ${BASE_URL}`);
  console.log(` Concurrent Bots: ${BOT_COUNT} active simulated users`);
  console.log(` Test Duration  : ${DURATION_SEC === 0 ? 'Continuous (Press Ctrl+C to stop)' : `${DURATION_SEC} seconds`}`);
  console.log(` Request Timeout: ${TIMEOUT_MS / 1000}s per request`);
  console.log(` Per-Bot Delay  : ${IS_FLOOD ? '0ms (Flood Mode)' : `${DELAY_MS}ms`}`);
  console.log('='.repeat(80));
  console.log('💡 TIP: Keep your Grafana Dashboard open at http://44.223.85.57:3000 to see real-time CPU/Network spikes!');
  console.log('-'.repeat(80));

  const startTime = Date.now();
  printDashboard(startTime);

  // Handle Ctrl+C gracefully
  process.on('SIGINT', async () => {
    if (isStopping) return;
    isStopping = true;
    console.log('\n\n🛑 Received SIGINT (Ctrl+C). Gracefully stopping bots and calculating report...');
    isRunning = false;
    if (dashboardInterval) clearInterval(dashboardInterval);
    const totalElapsedSec = Math.max(1, Math.floor((Date.now() - startTime) / 1000));
    printSummary(totalElapsedSec);
    process.exit(0);
  });

  // Spawn bot workers
  const botPromises = [];
  for (let i = 1; i <= BOT_COUNT; i++) {
    botPromises.push(runBot(i));
  }

  // Timer if duration > 0
  if (DURATION_SEC > 0) {
    await new Promise((resolve) => setTimeout(resolve, DURATION_SEC * 1000));
    isRunning = false;
    if (dashboardInterval) clearInterval(dashboardInterval);
    await Promise.all(botPromises);
    const totalElapsedSec = Math.max(1, Math.floor((Date.now() - startTime) / 1000));
    printSummary(totalElapsedSec);
  } else {
    // Continuous mode - wait until SIGINT
    await Promise.all(botPromises);
  }
}

main().catch(console.error);
