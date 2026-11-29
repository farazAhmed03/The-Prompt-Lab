#!/usr/bin/env python3
"""
PromptVerse AI Hub - Enterprise Traffic & Load Simulation Bot Engine
Simulates 50-100 concurrent real-world users interacting with the platform.
Uses only standard library (urllib, threading, concurrent.futures) - zero pip installs required.
"""

import sys
import time
import random
import json
import argparse
from urllib import request, error
from concurrent.futures import ThreadPoolExecutor

# Default Target
DEFAULT_TARGET = "https://devops-project-demo.study"

# Predefined prompt searches and filters
SEARCH_TERMS = ["Docker", "Kubernetes", "DevOps", "CI/CD", "Security", "Python", "Terraform", "React", "AWS", "Nginx"]
CATEGORIES = ["Software Development", "DevOps & Cloud", "Data & AI", "Cybersecurity", "Writing & Content"]
MODELS = ["GPT-4", "Claude", "Gemini", "Llama 3"]

# Metrics collectors
stats = {
    "requests": 0,
    "success": 0,
    "errors": 0,
    "latencies": [],
}

def make_request(method, url, data=None, headers=None):
    """Sends an HTTP/HTTPS request and measures response latency."""
    if headers is None:
        headers = {}
    headers.setdefault("User-Agent", "PromptVerse-TrafficBot/1.0 (Simulation)")
    headers.setdefault("Accept", "application/json")

    req_data = None
    if data:
        req_data = json.dumps(data).encode("utf-8")
        headers.setdefault("Content-Type", "application/json")

    req = request.Request(url, data=req_data, headers=headers, method=method)
    start_time = time.time()
    status_code = 0
    try:
        with request.urlopen(req, timeout=8) as resp:
            status_code = resp.status
            resp.read() # consume body
            latency = (time.time() - start_time) * 1000
            return status_code, latency, None
    except error.HTTPError as e:
        latency = (time.time() - start_time) * 1000
        return e.code, latency, str(e)
    except Exception as e:
        latency = (time.time() - start_time) * 1000
        return 0, latency, str(e)

def bot_worker(bot_id, base_url, stop_event):
    """Simulates a single realistic user session performing continuous actions."""
    # print(f"[*] Bot #{bot_id} started session.")
    while not stop_event.is_set():
        # Pick a random user action
        action = random.choice([
            "health_check",
            "browse_prompts",
            "search_keyword",
            "filter_category",
            "sort_popular",
            "copy_prompt",
        ])

        try:
            if action == "health_check":
                code, lat, err = make_request("GET", f"{base_url}/api/status")
            elif action == "browse_prompts":
                code, lat, err = make_request("GET", f"{base_url}/api/prompts")
            elif action == "search_keyword":
                kw = random.choice(SEARCH_TERMS)
                code, lat, err = make_request("GET", f"{base_url}/api/prompts?search={kw}")
            elif action == "filter_category":
                cat = random.choice(CATEGORIES).replace(" ", "%20").replace("&", "%26")
                code, lat, err = make_request("GET", f"{base_url}/api/prompts?category={cat}")
            elif action == "sort_popular":
                code, lat, err = make_request("GET", f"{base_url}/api/prompts?sort=popular")
            elif action == "copy_prompt":
                # Simulated prompt copy (test realistic engagement)
                code, lat, err = make_request("GET", f"{base_url}/api/prompts?sort=popular")

            stats["requests"] += 1
            if 200 <= code < 400:
                stats["success"] += 1
            else:
                stats["errors"] += 1
            stats["latencies"].append(lat)

        except Exception:
            stats["requests"] += 1
            stats["errors"] += 1

        # Realistic human think-time jitter (0.1 to 0.8 seconds between actions)
        time.sleep(random.uniform(0.1, 0.6))

def print_live_dashboard(duration, bot_count, base_url):
    """Prints a clean CLI dashboard of active traffic stats."""
    start_time = time.time()
    while time.time() - start_time < duration:
        elapsed = int(time.time() - start_time)
        remaining = duration - elapsed
        reqs = stats["requests"]
        succ = stats["success"]
        errs = stats["errors"]
        lats = stats["latencies"][-100:] if stats["latencies"] else [0]
        avg_lat = sum(lats) / len(lats) if lats else 0
        rps = int(reqs / elapsed) if elapsed > 0 else 0

        sys.stdout.write(
            f"\r🚀 [Active Bots: {bot_count:3d}] | "
            f"⏱️ {elapsed:2d}s/{duration:2d}s | "
            f"Reqs: {reqs:5d} ({rps:3d} req/s) | "
            f"✅ 200 OK: {succ:5d} | "
            f"❌ Errors: {errs:3d} | "
            f"⚡ Latency: {avg_lat:5.1f}ms   "
        )
        sys.stdout.flush()
        time.sleep(1)
    print("\n")

def main():
    parser = argparse.ArgumentParser(description="PromptVerse 50-100 User Traffic Bot Simulator")
    parser.add_argument("--bots", type=int, default=50, help="Number of concurrent bots (default: 50)")
    parser.add_argument("--duration", type=int, default=60, help="Duration in seconds (default: 60)")
    parser.add_argument("--url", type=str, default=DEFAULT_TARGET, help="Target application URL")
    args = parser.parse_args()

    print("=" * 80)
    print(" 🔥 PROMPTVERSE PRODUCTION TRAFFIC SIMULATION ENGINE 🔥")
    print(f" Target URL     : {args.url}")
    print(f" Concurrent Bots: {args.bots} active simulated users")
    print(f" Test Duration  : {args.duration} seconds")
    print("=" * 80)
    print("💡 TIP: Keep your Grafana Dashboard open at http://44.223.85.57:3000 to see real-time metrics!")
    print("-" * 80)

    import threading
    stop_event = threading.Event()

    executor = ThreadPoolExecutor(max_workers=args.bots)
    for i in range(args.bots):
        executor.submit(bot_worker, i + 1, args.url, stop_event)

    try:
        print_live_dashboard(args.duration, args.bots, args.url)
    except KeyboardInterrupt:
        print("\n\n[!] Simulation interrupted by user.")
    finally:
        stop_event.set()
        executor.shutdown(wait=False)

    print("=" * 80)
    print(" 📊 FINAL LOAD TEST SUMMARY")
    print(f" Total Requests Sent  : {stats['requests']}")
    print(f" Successful Responses : {stats['success']} ({(stats['success']/stats['requests']*100) if stats['requests'] else 0:.1f}%)")
    print(f" Failed Requests      : {stats['errors']}")
    if stats["latencies"]:
        print(f" Average Latency      : {sum(stats['latencies'])/len(stats['latencies']):.2f} ms")
        print(f" Min / Max Latency    : {min(stats['latencies']):.1f} ms / {max(stats['latencies']):.1f} ms")
    print("=" * 80)

if __name__ == "__main__":
    main()
