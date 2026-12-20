import os
from PIL import Image, ImageDraw, ImageFont

def create_architecture_diagram():
    W, H = 2000, 1150
    img = Image.new("RGBA", (W, H), (15, 23, 42, 255)) # #0F172A slate-900
    draw = ImageDraw.Draw(img)

    # Try loading default system fonts or fallback
    try:
        font_title = ImageFont.truetype("arialbd.ttf", 36)
        font_sub = ImageFont.truetype("arial.ttf", 20)
        font_header = ImageFont.truetype("arialbd.ttf", 24)
        font_card_title = ImageFont.truetype("arialbd.ttf", 20)
        font_card_body = ImageFont.truetype("arial.ttf", 15)
        font_badge = ImageFont.truetype("arialbd.ttf", 13)
        font_arrow = ImageFont.truetype("arialbd.ttf", 14)
    except:
        font_title = font_sub = font_header = font_card_title = font_card_body = font_badge = font_arrow = ImageFont.load_default()

    # Grid background dots
    for x in range(0, W, 40):
        for y in range(0, H, 40):
            draw.ellipse((x-1, y-1, x+1, y+1), fill=(30, 41, 59, 180))

    # Header
    draw.text((70, 45), "⚡ PromptVerse AI Hub — AWS EC2 Dual-Stack Architecture", font=font_title, fill=(56, 189, 248, 255)) # sky-400
    draw.text((70, 90), "Production Application Cluster & High-Fidelity Observability Stack (100% Dockerized on t3.micro / 44.223.85.57)", font=font_sub, fill=(148, 163, 184, 255)) # slate-400

    # Section 1: Ingress & Clients (Left Column)
    ingress_box = (70, 160, 380, 1070)
    draw.rounded_rectangle(ingress_box, radius=16, fill=(30, 41, 59, 140), outline=(51, 65, 85, 255), width=2)
    draw.text((95, 185), "🌐 External Traffic Ingress", font=font_header, fill=(248, 250, 252, 255))

    # Client Card A: Public Users
    client_a = (95, 240, 355, 420)
    draw.rounded_rectangle(client_a, radius=12, fill=(15, 23, 42, 220), outline=(14, 165, 233, 255), width=2)
    draw.text((115, 260), "Public Web Users", font=font_card_title, fill=(56, 189, 248, 255))
    draw.text((115, 295), "• Browser SPA Traffic\n• HTTPS :443 (Let's Encrypt SSL)\n• HTTP :80 (Auto 301 Redirect)\n• devops-project-demo.study", font=font_card_body, fill=(203, 213, 225, 255), spacing=6)

    # Client Card B: Traffic Bots / Load Generator
    client_b = (95, 460, 355, 620)
    draw.rounded_rectangle(client_b, radius=12, fill=(15, 23, 42, 220), outline=(245, 158, 11, 255), width=2)
    draw.text((115, 480), "Traffic Bots / Load Engine", font=font_card_title, fill=(251, 191, 36, 255))
    draw.text((115, 515), "• 50-300+ Automated Personas\n• Real-Life Prompt Publishing\n• Bcrypt Stress & Flood Testing\n• scripts/traffic_bots.js", font=font_card_body, fill=(203, 213, 225, 255), spacing=6)

    # Client Card C: DevOps & SRE Engineers
    client_c = (95, 660, 355, 840)
    draw.rounded_rectangle(client_c, radius=12, fill=(15, 23, 42, 220), outline=(168, 85, 247, 255), width=2)
    draw.text((115, 680), "DevOps & SRE On-Call", font=font_card_title, fill=(192, 132, 252, 255))
    draw.text((115, 715), "• Grafana Analytics :3000\n• Prometheus UI & TSDB :9090\n• Incident Triage & Alerts\n• SSH Shell Administration :22", font=font_card_body, fill=(203, 213, 225, 255), spacing=6)

    # AWS EC2 Outer Boundary
    ec2_box = (430, 160, 1930, 1070)
    draw.rounded_rectangle(ec2_box, radius=20, fill=(15, 23, 42, 100), outline=(99, 102, 241, 255), width=3)
    draw.text((460, 185), "☁️ AWS EC2 Host: devops-project-main-server (t3.micro | 2 vCPUs | 1GB RAM | Ubuntu 24.04)", font=font_header, fill=(129, 140, 248, 255))

    # STACK A: Application Stack
    app_stack_box = (460, 240, 1150, 1030)
    draw.rounded_rectangle(app_stack_box, radius=16, fill=(30, 41, 59, 120), outline=(16, 185, 129, 255), width=2)
    draw.text((490, 265), "🚀 1. Application Stack (/home/ubuntu/The-Prompt-Lab)", font=font_card_title, fill=(52, 211, 153, 255))
    draw.text((490, 295), "Managed via docker-compose.yaml | Bridge Network: mern-network", font=font_card_body, fill=(148, 163, 184, 255))

    # App Container 1: Frontend
    box_fe = (490, 335, 1120, 520)
    draw.rounded_rectangle(box_fe, radius=12, fill=(15, 23, 42, 230), outline=(52, 211, 153, 255), width=2)
    draw.text((515, 355), "Container: mern-frontend (React 19 + Nginx 1.31)", font=font_card_title, fill=(248, 250, 252, 255))
    draw.text((515, 390), "• Roles: Reverse Proxy, Static Asset Server, SSL Termination\n• Ports: 0.0.0.0:80 -> 8080 (HTTP) | 0.0.0.0:443 -> 8443 (HTTPS)\n• SSL: Mounted Let's Encrypt /etc/letsencrypt live certs\n• Proxies /api/* requests to backend:5000", font=font_card_body, fill=(203, 213, 225, 255), spacing=5)

    # App Container 2: Backend
    box_be = (490, 550, 1120, 755)
    draw.rounded_rectangle(box_be, radius=12, fill=(15, 23, 42, 230), outline=(52, 211, 153, 255), width=2)
    draw.text((515, 570), "Container: mern-backend (Node.js 22 + Express)", font=font_card_title, fill=(248, 250, 252, 255))
    draw.text((515, 605), "• Roles: RESTful API Engine, JWT Authentication, Bcrypt Hashing\n• Internal Port: 5000/tcp (Direct access from Nginx over mern-network)\n• APIs: /api/auth, /api/prompts, /api/status, /api/categories\n• Self-healing fallback: In-Memory cache if MongoDB is rebooting", font=font_card_body, fill=(203, 213, 225, 255), spacing=5)

    # App Container 3: MongoDB
    box_db = (490, 785, 1120, 990)
    draw.rounded_rectangle(box_db, radius=12, fill=(15, 23, 42, 230), outline=(52, 211, 153, 255), width=2)
    draw.text((515, 805), "Container: mern-mongodb (MongoDB 7.0 Community)", font=font_card_title, fill=(248, 250, 252, 255))
    draw.text((515, 840), "• Roles: Primary Database for Prompts, Users, Likes, and Analytics\n• Internal Port: 27017/tcp (Isolated inside mern-network)\n• Storage: Persistent Named Volume 'mongo-data' mounted to /data/db\n• Companion: mern-mongo-express admin console", font=font_card_body, fill=(203, 213, 225, 255), spacing=5)

    # STACK B: Observability & Monitoring Stack
    mon_stack_box = (1200, 240, 1900, 1030)
    draw.rounded_rectangle(mon_stack_box, radius=16, fill=(30, 41, 59, 120), outline=(245, 158, 11, 255), width=2)
    draw.text((1230, 265), "📊 2. Monitoring & SRE Stack (/home/ubuntu/monitoring)", font=font_card_title, fill=(251, 191, 36, 255))
    draw.text((1230, 295), "Managed via docker-compose.yml | Config: prometheus.yml", font=font_card_body, fill=(148, 163, 184, 255))

    # Mon Container 1: Grafana
    box_graf = (1230, 335, 1870, 465)
    draw.rounded_rectangle(box_graf, radius=12, fill=(15, 23, 42, 230), outline=(245, 158, 11, 255), width=2)
    draw.text((1255, 355), "Container: grafana (Grafana Labs Official)", font=font_card_title, fill=(248, 250, 252, 255))
    draw.text((1255, 385), "• Visual Analytics, Dashboards & Alert Thresholds\n• Public Port: 0.0.0.0:3000 -> 3000 (Protected by Security Group)\n• Datasource: Prometheus TSDB (http://prometheus:9090)", font=font_card_body, fill=(203, 213, 225, 255), spacing=4)

    # Mon Container 2: Prometheus
    box_prom = (1230, 485, 1870, 615)
    draw.rounded_rectangle(box_prom, radius=12, fill=(15, 23, 42, 230), outline=(245, 158, 11, 255), width=2)
    draw.text((1255, 505), "Container: prometheus (prom/prometheus)", font=font_card_title, fill=(248, 250, 252, 255))
    draw.text((1255, 535), "• Time-Series DB, PromQL Query Engine, Pull Collector\n• Public Port: 0.0.0.0:9090 -> 9090\n• Scrapes: node-exporter (15s), process-exporter (15s), cadvisor (15s)", font=font_card_body, fill=(203, 213, 225, 255), spacing=4)

    # Mon Container 3: cAdvisor
    box_cad = (1230, 635, 1870, 745)
    draw.rounded_rectangle(box_cad, radius=12, fill=(15, 23, 42, 230), outline=(56, 189, 248, 255), width=2)
    draw.text((1255, 650), "Container: cadvisor (Google Container Advisor)", font=font_card_title, fill=(56, 189, 248, 255))
    draw.text((1255, 680), "• Per-Container CPU %, Memory Usage, Network I/O, Restarts\n• Mounts /var/run/docker.sock & /sys/fs/cgroup\n• Scrape Target: cadvisor:8080 (Exclusively for container telemetry)", font=font_card_body, fill=(203, 213, 225, 255), spacing=4)

    # Mon Container 4: Node Exporter
    box_node = (1230, 765, 1870, 875)
    draw.rounded_rectangle(box_node, radius=12, fill=(15, 23, 42, 230), outline=(245, 158, 11, 255), width=2)
    draw.text((1255, 780), "Container: node-exporter (Host Hardware Telemetry)", font=font_card_title, fill=(248, 250, 252, 255))
    draw.text((1255, 810), "• EC2 Host Metrics: Overall CPU, RAM, Disk I/O, Network RX/TX\n• Mounts /proc and /sys from EC2 rootfs\n• Scrape Target: node-exporter:9100", font=font_card_body, fill=(203, 213, 225, 255), spacing=4)

    # Mon Container 5: Process Exporter
    box_proc = (1230, 895, 1870, 1005)
    draw.rounded_rectangle(box_proc, radius=12, fill=(15, 23, 42, 230), outline=(245, 158, 11, 255), width=2)
    draw.text((1255, 910), "Container: process-exporter (Process Tracking)", font=font_card_title, fill=(248, 250, 252, 255))
    draw.text((1255, 940), "• Tracks Node, Nginx, Mongo, Systemd threads & context switches\n• Scrape Target: process-exporter:9256\n• Configured via process-exporter.yml", font=font_card_body, fill=(203, 213, 225, 255), spacing=4)

    # Inter-container & Traffic Connecting Lines / Arrows
    # Web Traffic Arrow (Ingress to Nginx)
    draw.line([(355, 330), (490, 420)], fill=(52, 211, 153, 255), width=3)
    draw.polygon([(490, 420), (475, 412), (475, 428)], fill=(52, 211, 153, 255))

    # Nginx to Backend Arrow
    draw.line([(805, 520), (805, 550)], fill=(52, 211, 153, 255), width=3)
    draw.polygon([(805, 550), (798, 540), (812, 540)], fill=(52, 211, 153, 255))

    # Backend to Mongo Arrow
    draw.line([(805, 755), (805, 785)], fill=(52, 211, 153, 255), width=3)
    draw.polygon([(805, 785), (798, 775), (812, 775)], fill=(52, 211, 153, 255))

    # SRE to Grafana Arrow
    draw.line([(355, 750), (430, 750), (430, 130), (1550, 130), (1550, 335)], fill=(168, 85, 247, 255), width=3)
    draw.polygon([(1550, 335), (1542, 320), (1558, 320)], fill=(168, 85, 247, 255))

    # Telemetry flow (Exporters to Prometheus)
    draw.line([(1550, 635), (1550, 615)], fill=(56, 189, 248, 255), width=3)
    draw.line([(1550, 765), (1550, 615)], fill=(245, 158, 11, 255), width=3)
    draw.line([(1550, 485), (1550, 465)], fill=(245, 158, 11, 255), width=3) # Prom to Grafana

    out_path = os.path.abspath("docs/promptverse_monitoring_architecture.png")
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    img.save(out_path, "PNG")
    print(f"Diagram saved successfully to: {out_path}")

if __name__ == "__main__":
    create_architecture_diagram()
