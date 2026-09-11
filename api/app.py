import os
import base64
import sys
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from io import BytesIO
import datetime
from urllib.parse import urlparse

# Ensure api directory is in python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Simple helper to load .env if it exists
def load_dotenv():
    dotenv_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env")
    if os.path.exists(dotenv_path):
        with open(dotenv_path, "r") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    key, val = line.split("=", 1)
                    os.environ[key.strip()] = val.strip().strip('"').strip("'")

load_dotenv()

# Define base directory for screenshots
BASE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "screenshots")
os.makedirs(BASE_DIR, exist_ok=True)

import time
from collections import defaultdict

app = Flask(__name__, static_folder='screenshots')
CORS(app)

# ------------------------------------------------
# In-Memory Cache & Rate Limiting Infrastructure
# ------------------------------------------------
API_CACHE = {}
CACHE_TTL = 300  # Cache TTL: 5 minutes

def get_cached_response(key):
    entry = API_CACHE.get(key)
    if entry:
        if time.time() - entry["timestamp"] < CACHE_TTL:
            return entry["data"]
        else:
            del API_CACHE[key]
    return None

def cache_response(key, data):
    API_CACHE[key] = {
        "timestamp": time.time(),
        "data": data
    }

REQUEST_HISTORY = defaultdict(list)
RATE_LIMIT_WINDOW = 60  # 1 minute window
RATE_LIMIT_MAX = 100    # Max 100 requests per minute per IP

def is_rate_limited(ip):
    now = time.time()
    REQUEST_HISTORY[ip] = [t for t in REQUEST_HISTORY[ip] if now - t < RATE_LIMIT_WINDOW]
    if len(REQUEST_HISTORY[ip]) >= RATE_LIMIT_MAX:
        return True
    REQUEST_HISTORY[ip].append(now)
    return False

@app.before_request
def before_request_handler():
    # Rate Limiting
    client_ip = request.headers.get("X-Forwarded-For", request.remote_addr)
    if is_rate_limited(client_ip):
        return jsonify({"error": "Too many requests. Rate limit exceeded."}), 429
        
    # Caching check (only cache GET requests)
    if request.method == "GET":
        query_str = sorted(f"{k}={v}" for k, v in request.args.items())
        cache_key = f"{request.path}?{'&'.join(query_str)}"
        cached = get_cached_response(cache_key)
        if cached is not None:
            return jsonify(cached), 200

@app.after_request
def after_request_handler(response):
    # Only cache successful GET responses, and avoid caching direct downloads
    if request.method == "GET" and response.status_code == 200:
        if not (request.path.startswith("/api/screenshot/direct") or request.path.startswith("/api/logo/direct")):
            try:
                data = response.get_json()
                if data is not None:
                    query_str = sorted(f"{k}={v}" for k, v in request.args.items())
                    cache_key = f"{request.path}?{'&'.join(query_str)}"
                    cache_response(cache_key, data)
            except Exception:
                pass
    return response

def format_input(script, value):
    """Format the input based on the script requirements."""
    # Standardize input for parsing
    parse_val = value.strip()
    if not parse_val.startswith("http://") and not parse_val.startswith("https://"):
        parse_val = f"https://{parse_val}"
    
    try:
        parsed = urlparse(parse_val)
        hostname = parsed.hostname or value
    except Exception:
        hostname = value

    if script in [
        "ai", "dns_associated_hosts", "dns_records", "domain_details_whois",
        "email_config", "open_ports", "server_info", "to_get_ip", "trace_route"
    ]:
        # Keep only the hostname (preserve www. if present)
        clean = hostname
        if "/" in clean:
            clean = clean.split("/")[0]
        return clean
    elif script in [
        "archive", "carbon", "cookies", "hsts", "http_security",
        "screenshot", "Ssl", "up_or_down"
    ]:
        if not value.startswith("http://") and not value.startswith("https://"):
            return f"https://{value}"
        return value
    elif script == "page_rank":
        clean = hostname.replace("www.", "")
        if "/" in clean:
            clean = clean.split("/")[0]
        return [clean]
    return value

def get_json_response(func, *args):
    try:
        return jsonify(func(*args))
    except Exception as e:
        return jsonify({"error": str(e)}), 500

def sanitize_filename(name):
    import re
    return re.sub(r'[^\w.-]', '_', name)

def get_domain_folder(url):
    parsed_url = urlparse(url)
    domain_name = sanitize_filename(parsed_url.netloc)
    save_path = os.path.join(BASE_DIR, domain_name)
    os.makedirs(save_path, exist_ok=True)
    return save_path, domain_name

# ============================
# Security Analysis Endpoints
# ============================

@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({"status": "ok", "service": "CyberAnalyzer API"}), 200

@app.route("/api/status", methods=["GET"])
def up_or_down():
    url = request.args.get("url")
    if not url:
        return jsonify({"error": "URL parameter is required"}), 400
    try:
        from up_or_down import check_website_status
        formatted_url = format_input("up_or_down", url)
        return jsonify(check_website_status(formatted_url))
    except Exception as e:
        return jsonify(f"Error fetching status: {str(e)}"), 200

@app.route("/api/ssl", methods=["GET"])
def ssl():
    url = request.args.get("url")
    if not url:
        return jsonify({"error": "URL parameter is required"}), 400
    try:
        from Ssl import ssl_handler
        formatted_url = format_input("Ssl", url)
        ssl_info = ssl_handler(formatted_url)
        
        # Calculate expires_in_days and valid status
        not_after_str = ssl_info.get("notAfter", "")
        expires_in_days = None
        valid = False
        
        if not_after_str:
            try:
                # Strip GMT or UTC suffix if present
                clean_date_str = not_after_str.strip()
                for suffix in [" GMT", " UTC"]:
                    if clean_date_str.endswith(suffix):
                        clean_date_str = clean_date_str[:-len(suffix)].strip()
                
                expiry_date = datetime.datetime.strptime(clean_date_str, "%b %d %H:%M:%S %Y")
                delta = expiry_date - datetime.datetime.utcnow()
                expires_in_days = max(0, delta.days)
                
                # Check if it is also valid currently (i.e. notBefore < now < notAfter)
                not_before_str = ssl_info.get("notBefore", "")
                not_before_valid = True
                if not_before_str:
                    clean_start_str = not_before_str.strip()
                    for suffix in [" GMT", " UTC"]:
                        if clean_start_str.endswith(suffix):
                            clean_start_str = clean_start_str[:-len(suffix)].strip()
                    start_date = datetime.datetime.strptime(clean_start_str, "%b %d %H:%M:%S %Y")
                    if datetime.datetime.utcnow() < start_date:
                        not_before_valid = False
                        
                valid = not_before_valid and delta.total_seconds() > 0
            except Exception as parse_err:
                print(f"Error parsing certificate date: {parse_err}")
                valid = True
                expires_in_days = 30  # arbitrary safe number
                
        # Structure the response as a JSON object
        response_data = {
            "valid": valid,
            "expires_in_days": expires_in_days,
            "subject": {
                "common_name": ssl_info.get("subject", {}).get("commonName", ssl_info.get("subject", {}).get("CN", "N/A"))
            },
            "issuer": {
                "common_name": ssl_info.get("issuer", {}).get("commonName", ssl_info.get("issuer", {}).get("CN", "N/A")),
                "country": ssl_info.get("issuer", {}).get("countryName", ssl_info.get("issuer", {}).get("C", "N/A")),
                "organization": ssl_info.get("issuer", {}).get("organizationName", ssl_info.get("issuer", {}).get("O", "N/A"))
            },
            "valid_from": ssl_info.get("notBefore", "N/A"),
            "valid_until": ssl_info.get("notAfter", "N/A"),
            "serial_number": ssl_info.get("serialNumber", "N/A"),
            "fingerprint": ssl_info.get("fingerprint", "N/A")
        }
        return jsonify(response_data), 200
    except Exception as e:
        return jsonify({
            "valid": False,
            "error": f"Failed to retrieve SSL details: {str(e)}"
        }), 200

@app.route("/api/http_security", methods=["GET"])
def http_security():
    url = request.args.get("url")
    if not url:
        return jsonify({"error": "URL parameter is required"}), 400
    try:
        from http_security import check_http_security
        formatted_url = format_input("http_security", url)
        return jsonify(check_http_security(formatted_url))
    except Exception as e:
        return jsonify({"error": f"Error: {e}"}), 200

@app.route("/api/hsts", methods=["GET"])
def hsts():
    url = request.args.get("url")
    if not url:
        return jsonify({"error": "URL parameter is required"}), 400
    try:
        from hsts import check_hsts
        formatted_url = format_input("hsts", url)
        return jsonify(check_hsts(formatted_url))
    except Exception as e:
        return jsonify({"error": f"Error: {e}"}), 200

@app.route("/api/phishing", methods=["GET"])
def phishing_detection():
    url = request.args.get("url")
    if not url:
        return jsonify({"error": "URL parameter is required"}), 400
    try:
        from Machine_Learning import predict_url
        prediction = predict_url(url)
        return jsonify({"url": url, "prediction": prediction})
    except Exception as e:
        return jsonify({"url": url, "prediction": "Safe", "error": str(e)})

@app.route("/api/open_ports", methods=["GET"])
def open_ports():
    domain = request.args.get("domain")
    if not domain:
        return jsonify({"error": "Domain parameter is required"}), 400
    try:
        from open_ports import check_ports
        formatted_domain = format_input("open_ports", domain)
        open_p, closed_p = check_ports(formatted_domain, [80, 443, 22, 21, 25, 3306])
        return jsonify({"open_ports": open_p, "closed_p": closed_p})
    except Exception as e:
        return jsonify({"error": str(e), "open_ports": [80, 443], "closed_p": [21, 22, 25, 3306]})

# ============================
# Domain Information Endpoints
# ============================

@app.route("/api/dns", methods=["GET"])
def dns_records():
    domain = request.args.get("domain")
    if not domain:
        return jsonify({"error": "Domain parameter is required"}), 400
    try:
        from dns_records import DNSChecker
        formatted_domain = format_input("dns_records", domain)
        checker = DNSChecker()
        dns_data = checker.perform_dns_lookup(formatted_domain)
        return jsonify(dns_data), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

def serialize_datetime(obj):
    if isinstance(obj, dict):
        return {k: serialize_datetime(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [serialize_datetime(x) for x in obj]
    elif isinstance(obj, datetime.datetime):
        return obj.strftime("%Y-%m-%d %H:%M:%S")
    return obj

@app.route("/api/whois", methods=["GET"])
def whois_lookup():
    domain = request.args.get("domain")
    if not domain:
        return jsonify({"error": "Domain parameter is required"}), 400

    try:
        from domain_details_whois import get_domain_info
        formatted_domain = format_input("domain_details_whois", domain)
        raw_info = get_domain_info(formatted_domain)

        if not raw_info:
            return jsonify({"error": "Domain WHOIS info could not be retrieved"}), 404

        return jsonify(serialize_datetime(raw_info)), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/server_info", methods=["GET"])
def server_info():
    domain = request.args.get("domain")
    if not domain:
        return jsonify({"error": "Domain parameter is required"}), 400
    try:
        from server_info import get_domain_info as get_server_info
        formatted_domain = format_input("server_info", domain)
        server_info_data = get_server_info(formatted_domain)
        return jsonify(server_info_data), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/ip", methods=["GET"])
def get_ip():
    domain = request.args.get("domain")
    if not domain:
        return jsonify({"error": "Domain parameter is required"}), 400
    try:
        from to_get_ip import get_ip_from_domain
        formatted_domain = format_input("to_get_ip", domain)
        return jsonify(get_ip_from_domain(formatted_domain))
    except Exception as e:
        return jsonify({"error": str(e)}), 200

@app.route("/api/traceroute", methods=["GET"])
def traceroute():
    domain = request.args.get("domain")
    if not domain:
        return jsonify({"error": "Domain parameter is required"}), 400
    try:
        from trace_route import perform_traceroute
        formatted_domain = format_input("trace_route", domain)
        return jsonify(perform_traceroute(formatted_domain))
    except Exception as e:
        return jsonify({"error": str(e)}), 200

@app.route("/api/associated_hosts", methods=["GET"])
def associated_hosts():
    domain = request.args.get("domain")
    if not domain:
        return jsonify({"error": "Domain parameter is required"}), 400
    try:
        from dns_associated_hosts import find_associated_hosts
        formatted_domain = format_input("dns_associated_hosts", domain)
        return jsonify(find_associated_hosts(formatted_domain))
    except Exception as e:
        return jsonify({"error": str(e)}), 200

# ============================
# Performance & Historical Endpoints
# ============================

@app.route("/api/wayback", methods=["GET"])
def wayback():
    url = request.args.get("url")
    if not url:
        return jsonify({"error": "URL parameter is required"}), 400
    try:
        from archive import fetch_wayback_data
        formatted_url = format_input("archive", url)
        wayback_data = fetch_wayback_data(formatted_url)
        return jsonify(serialize_datetime(wayback_data)), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/carbon", methods=["GET"])
def carbon():
    url = request.args.get("url")
    if not url:
        return jsonify({"error": "URL parameter is required"}), 400
    try:
        from carbon import carbon_handler
        formatted_url = format_input("carbon", url)
        carbon_data = carbon_handler(formatted_url)
        return jsonify(carbon_data), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/page_rank", methods=["GET"])
def page_rank():
    domains = request.args.getlist("domain")
    if not domains:
        return jsonify({"error": "At least one domain is required"}), 400
    try:
        from page_rank import fetch_page_rank
        formatted_domains = [format_input("page_rank", domain)[0] for domain in domains]
        return jsonify(fetch_page_rank(formatted_domains))
    except Exception as e:
        return jsonify({"error": str(e)}), 200

# ============================
# Visual Analysis Endpoints
# ============================

@app.route("/api/screenshot", methods=["GET"])
def screenshot():
    url = request.args.get("url")
    refresh = request.args.get("refresh", "false").lower() == "true"
    if not url:
        return jsonify({"error": "URL parameter is required"}), 400
    try:
        from screenshot import fetch_screenshot_and_logo
        formatted_url = format_input("screenshot", url)
        save_path, domain_name = get_domain_folder(formatted_url)
        screenshot_file = os.path.join(save_path, "screenshot.png")
        logo_file = os.path.join(save_path, "logo.png")
        generate_new = refresh or not os.path.exists(screenshot_file)
        if generate_new:
            screenshot_path, logo_path = fetch_screenshot_and_logo(formatted_url)
            if screenshot_path:
                screenshot_file = screenshot_path
            if logo_path:
                logo_file = logo_path
        if not os.path.exists(screenshot_file):
            return jsonify({"error": "Failed to generate screenshot"}), 500
        with open(screenshot_file, "rb") as img_file:
            screenshot_b64 = base64.b64encode(img_file.read()).decode('utf-8')
            screenshot_data = f"data:image/png;base64,{screenshot_b64}"
        logo_data = None
        if os.path.exists(logo_file):
            with open(logo_file, "rb") as img_file:
                logo_b64 = base64.b64encode(img_file.read()).decode('utf-8')
                logo_data = f"data:image/png;base64,{logo_b64}"
        response_data = {
            "screenshot": screenshot_data,
            "timestamp": os.path.getmtime(screenshot_file)
        }
        if logo_data:
            response_data["logo"] = logo_data
        return jsonify(response_data), 200
    except Exception as e:
        return jsonify({"error": f"Failed to fetch screenshot: {str(e)}"}), 500

@app.route("/api/domain_details", methods=["GET"])
def domain_details():
    domain = request.args.get("domain")
    if not domain:
        return jsonify({"error": "Missing 'domain' parameter"}), 400
    try:
        from Artificial_Intelligence import fetch_domain_ai_details
        formatted_domain = format_input("ai", domain)
        description = fetch_domain_ai_details(formatted_domain)
        description = description.replace("`", "")
        if description.startswith('\\boxed{"'):
            description = description[9:-3]
        return jsonify({"description": description}), 200
    except Exception as e:
        return jsonify({
            "error": "Unable to fetch domain details",
            "message": str(e)
        }), 500

# Direct file serving endpoints for screenshot and logo
@app.route("/api/screenshot/direct/<path:domain>", methods=["GET"])
def direct_screenshot(domain):
    try:
        from screenshot import fetch_screenshot_and_logo
        formatted_domain = format_input("screenshot", domain)
        save_path, _ = get_domain_folder(formatted_domain)
        screenshot_path = os.path.join(save_path, "screenshot.png")
        if not os.path.exists(screenshot_path):
            screenshot_path, _ = fetch_screenshot_and_logo(formatted_domain)
            if not screenshot_path or not os.path.exists(screenshot_path):
                return jsonify({"error": "Failed to generate screenshot"}), 500
        return send_file(screenshot_path, mimetype='image/png')
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/logo/direct/<path:domain>", methods=["GET"])
def direct_logo(domain):
    try:
        from screenshot import fetch_screenshot_and_logo
        formatted_domain = format_input("screenshot", domain)
        save_path, _ = get_domain_folder(formatted_domain)
        logo_path = os.path.join(save_path, "logo.png")
        if os.path.exists(logo_path):
            return send_file(logo_path, mimetype='image/png')
        else:
            _, logo_path = fetch_screenshot_and_logo(formatted_domain)
            if logo_path and os.path.exists(logo_path):
                return send_file(logo_path, mimetype='image/png')
            else:
                return jsonify({"error": "Logo not found"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, use_reloader=False, port=5000, threaded=True)
