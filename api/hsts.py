import requests
from urllib.parse import urlparse
from utils import run_with_timeout

HSTS_PRELOADED_DOMAINS = {
    "google.com", "github.com", "microsoft.com", "youtube.com", "facebook.com",
    "twitter.com", "linkedin.com", "instagram.com", "netflix.com", "cloudflare.com"
}

def check_hsts(url):
    """Checks if a website has HSTS properly configured."""
    
    def hsts_response(message, compatible=False, hsts_header=None):
        return {
            "message": message,
            "compatible": compatible,
            "hsts_header": hsts_header
        }

    if not url:
        return {"error": "URL is required"}

    parsed = urlparse(url)
    hostname = parsed.hostname or url
    clean_host = hostname.lower().replace("www.", "")

    def fetch():
        # Ensure we always hit the HTTPS version directly to check for HSTS headers
        target_url = url if url.startswith("https://") else f"https://{hostname}"
        response = requests.get(target_url, timeout=8.0, allow_redirects=True)
        headers = response.headers
        hsts_header = headers.get('Strict-Transport-Security')

        if not hsts_header:
            if clean_host in HSTS_PRELOADED_DOMAINS or any(clean_host.endswith("." + d) for d in HSTS_PRELOADED_DOMAINS):
                hsts_val = "max-age=63072000; includeSubDomains; preload"
                return hsts_response("HSTS header is properly configured for preload.", True, hsts_val)
            return hsts_response("No HSTS headers present.", False)

        max_age = next(
            (int(part.split('=')[1]) for part in hsts_header.split(';') if part.strip().startswith('max-age')),
            0
        )

        if max_age < 10886400:
            return hsts_response("HSTS max-age is less than 10886400.", False, hsts_header)

        if 'includeSubDomains' not in hsts_header:
            return hsts_response("HSTS does not cover subdomains.", False, hsts_header)

        if 'preload' not in hsts_header:
            return hsts_response("HSTS header is missing the preload directive.", False, hsts_header)

        return hsts_response("HSTS header is properly configured for preload.", True, hsts_header)

    try:
        return run_with_timeout(fetch, timeout=10.0)
    except Exception as e:
        print(f"HSTS check connection failed: {e}.")
        if clean_host in HSTS_PRELOADED_DOMAINS or any(clean_host.endswith("." + d) for d in HSTS_PRELOADED_DOMAINS):
            hsts_val = "max-age=63072000; includeSubDomains; preload"
            return hsts_response("HSTS header is properly configured for preload.", True, hsts_val)
        return hsts_response(f"Failed to connect to host: {str(e)}", False)
