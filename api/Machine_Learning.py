import re
from urllib.parse import urlparse

# Lists of popular trusted domains to bypass phishing alerts
TRUSTED_DOMAINS = {
    "google.com", "github.com", "youtube.com", "wikipedia.org", "facebook.com",
    "amazon.com", "apple.com", "microsoft.com", "reddit.com", "netflix.com",
    "twitter.com", "linkedin.com", "gmail.com", "yahoo.com", "outlook.com",
    "zoom.us", "instagram.com", "twitch.tv", "adobe.com", "dropbox.com",
    "spotify.com", "cloudflare.com", "google.co.in", "google.co.jp", "google.de",
    "google.co.uk", "google.fr", "google.it", "google.es", "google.ca"
}

# Suspicious keywords that often indicate phishing in non-trusted domains
PHISHING_KEYWORDS = [
    "secure", "login", "signin", "verify", "update", "banking", "paypal",
    "crypto", "wallet", "confirm", "account", "support", "billing", "free-",
    "giftcard", "verification", "netbank", "online-banking", "recover"
]

# TLDs frequently used for phishing sites
SUSPICIOUS_TLDS = {
    "xyz", "top", "work", "fit", "click", "cc", "gq", "cf", "ml", "ga", "tk", "date"
}

def predict_url(url: str) -> str:
    """Classify a URL as 'Safe' or 'Phishing' using rule-based heuristics directly."""
    try:
        parsed = urlparse(url)
        hostname = parsed.hostname or url
        hostname_lower = hostname.lower()
        
        # Clean hostname
        clean_host = hostname_lower.replace("www.", "")
        
        if clean_host in TRUSTED_DOMAINS:
            return "Safe"
            
        for trusted in TRUSTED_DOMAINS:
            if clean_host.endswith("." + trusted):
                return "Safe"
                
        if re.match(r"^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$", clean_host):
            return "Phishing"
            
        score = 0
        path_lower = parsed.path.lower()
        for keyword in PHISHING_KEYWORDS:
            if keyword in clean_host:
                score += 3
            if keyword in path_lower:
                score += 1
                
        popular_brands = ["google", "paypal", "microsoft", "apple", "netflix", "facebook", "amazon", "bank", "chase"]
        for brand in popular_brands:
            if brand in clean_host and not clean_host.endswith(brand + ".com") and not clean_host.endswith(brand + ".net"):
                score += 3
                
        subdomains = clean_host.split(".")
        if len(subdomains) > 3:
            score += 2
        if "-" in clean_host:
            score += 1
            
        tld = subdomains[-1] if subdomains else ""
        if tld in SUSPICIOUS_TLDS:
            score += 2
            
        if len(clean_host) > 40:
            score += 1
            
        if score >= 4:
            return "Phishing"
        else:
            return "Safe"
            
    except Exception:
        return "Safe"

if __name__ == "__main__":
    url_to_test = input("Enter a URL to check: ")
    print(f"Prediction: {predict_url(url_to_test)}")
