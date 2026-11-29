#!/usr/bin/env node
/**
 * PromptVerse AI Hub - Enterprise Concurrent Traffic & Load Generator
 * Simulates 50-100 real-world concurrent user bots interacting with the platform.
 * Built with native Node.js (v18+) async fetch - Zero dependencies needed!
 */

const TARGET_URL = process.env.TARGET_URL || 'https://devops-project-demo.study';
const SEARCH_TERMS = ['Docker', 'Kubernetes', 'DevOps', 'CI/CD', 'Security', 'Python', 'Terraform', 'React', 'AWS', 'Nginx'];
const CATEGORIES = ['Software Development', 'DevOps & Cloud', 'Data & AI', 'Cybersecurity', 'Writing & Content'];

// Parse CLI Arguments
const args = process.argv.slice(2);
let BOT_COUNT = 50;
let DURATION_SEC = 60;
let BASE_URL = TARGET_URL;
let IS_FLOOD = false;
let DELAY_MS = 0; // Default zero delay for maximum requests

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--bots' && args[i + 1]) BOT_COUNT = parseInt(args[i + 1], 10);
  if (args[i] === '--duration' && args[i + 1]) DURATION_SEC = parseInt(args[i + 1], 10);
  if (args[i] === '--url' && args[i + 1]) BASE_URL = args[i + 1];
  if (args[i] === '--delay' && args[i + 1]) DELAY_MS = parseInt(args[i + 1], 10);
  if (args[i] === '--flood') IS_FLOOD = true;
}

const stats = {
  requests: 0,
  success: 0,
  errors: 0,
  latencies: [],
};

let isRunning = true;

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
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    const res = await fetch(fullUrl, {
      method: 'GET',
      headers: {
        'User-Agent': `PromptVerse-Bot-${botId}/1.0`,
        'Accept': 'application/json',
      },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    await res.text(); // consume body
    const duration = performance.now() - start;

    stats.requests++;
    if (res.ok) {
      stats.success++;
    } else {
      stats.errors++;
    }
    stats.latencies.push(duration);
  } catch (err) {
    stats.requests++;
    stats.errors++;
    stats.latencies.push(performance.now() - start);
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

function printDashboard(startTime) {
  const interval = setInterval(() => {
    if (!isRunning) {
      clearInterval(interval);
      return;
    }
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const reqs = stats.requests;
    const succ = stats.success;
    const errs = stats.errors;
    const recentLats = stats.latencies.slice(-100);
    const avgLat = recentLats.length ? (recentLats.reduce((a, b) => a + b, 0) / recentLats.length).toFixed(1) : '0';
    const rps = elapsed > 0 ? Math.floor(reqs / elapsed) : 0;

    process.stdout.write(
      `\r🚀 [Bots: ${BOT_COUNT.toString().padStart(3)}] | ` +
      `⏱️  ${elapsed.toString().padStart(2)}s/${DURATION_SEC}s | ` +
      `Reqs: ${reqs.toString().padStart(5)} (${rps.toString().padStart(3)} req/s) | ` +
      `✅ 200 OK: ${succ.toString().padStart(5)} | ` +
      `❌ Errors: ${errs.toString().padStart(3)} | ` +
      `⚡ Latency: ${avgLat.padStart(5)}ms   `
    );
  }, 1000);
}

async function main() {
  console.log('='.repeat(80));
  console.log(' 🔥 PROMPTVERSE 50-100 USER PRODUCTION TRAFFIC BOT ENGINE 🔥');
  console.log(` Target URL     : ${BASE_URL}`);
  console.log(` Concurrent Bots: ${BOT_COUNT} active simulated users`);
  console.log(` Test Duration  : ${DURATION_SEC} seconds`);
  console.log('='.repeat(80));
  console.log('💡 TIP: Keep your Grafana Dashboard open at http://44.223.85.57:3000 to see real-time metrics!');
  console.log('-'.repeat(80));

  const startTime = Date.now();
  printDashboard(startTime);

  // Spawn bot promises
  const botPromises = [];
  for (let i = 1; i <= BOT_COUNT; i++) {
    botPromises.push(runBot(i));
  }

  // Timer to stop test
  setTimeout(() => {
    isRunning = false;
  }, DURATION_SEC * 1000);

  // Wait for all bots to conclude
  await Promise.all(botPromises);

  console.log('\n' + '='.repeat(80));
  console.log(' 📊 FINAL LOAD TEST SUMMARY');
  console.log(` Total Requests Sent  : ${stats.requests}`);
  console.log(` Successful Responses : ${stats.success} (${stats.requests ? ((stats.success / stats.requests) * 100).toFixed(1) : 0}%)`);
  console.log(` Failed Requests      : ${stats.errors}`);
  if (stats.latencies.length) {
    const avg = (stats.latencies.reduce((a, b) => a + b, 0) / stats.latencies.length).toFixed(1);
    const min = Math.min(...stats.latencies).toFixed(1);
    const max = Math.max(...stats.latencies).toFixed(1);
    console.log(` Latency (Avg/Min/Max): ${avg}ms / ${min}ms / ${max}ms`);
  }
  console.log('='.repeat(80));
}

main().catch(console.error);
