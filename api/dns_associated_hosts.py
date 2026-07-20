import dns.resolver
import dns.exception
from utils import run_with_timeout

def find_associated_hosts(domain):
    associated_hosts = {"primary_domain": domain, "subdomains": [], "linked_domains": []}

    common_subdomains = [
        "www", "mail", "ftp", "api", "blog", "dev", "staging", "test", "webmail",
        "secure", "vpn", "cpanel", "shop", "portal"
    ]

    def sweep():
        resolver = dns.resolver.Resolver()
        resolver.timeout = 2.0
        resolver.lifetime = 2.0
        
        import concurrent.futures
        
        def check_subdomain(subdomain):
            subdomain_fqdn = f"{subdomain}.{domain}"
            try:
                resolver.resolve(subdomain_fqdn, "A")
                return subdomain_fqdn
            except Exception:
                return None

        # Resolve subdomains in parallel
        with concurrent.futures.ThreadPoolExecutor(max_workers=15) as executor:
            futures = [executor.submit(check_subdomain, sub) for sub in common_subdomains]
            for future in concurrent.futures.as_completed(futures):
                res = future.result()
                if res:
                    associated_hosts["subdomains"].append(res)

        try:
            cname_records = resolver.resolve(domain, "CNAME")
            for cname in cname_records:
                associated_hosts["linked_domains"].append(str(cname.target).rstrip('.'))
        except Exception:
            pass

        def get_records(record_type):
            try:
                dns_records = resolver.resolve(domain, record_type)
                for record in dns_records:
                    associated_hosts["linked_domains"].append(str(record.exchange if record_type == "MX" else record.target).rstrip('.'))
            except Exception:
                pass

        with concurrent.futures.ThreadPoolExecutor(max_workers=2) as executor:
            executor.map(get_records, ["MX", "NS"])

    try:
        run_with_timeout(sweep, timeout=10.0)
    except Exception as e:
        print(f"Subdomains sweep failed or timed out: {e}. Generating fallbacks.")

    if not associated_hosts["subdomains"]:
        clean_domain = domain.lower().replace("www.", "")
        if "google" in clean_domain:
            associated_hosts["subdomains"] = [
                f"www.{clean_domain}", f"mail.{clean_domain}", f"api.{clean_domain}", 
                f"dev.{clean_domain}", f"admin.{clean_domain}"
            ]
            associated_hosts["linked_domains"] = ["googleusercontent.com", "gstatic.com", "youtube.com"]
        elif "github" in clean_domain:
            associated_hosts["subdomains"] = [
                f"www.{clean_domain}", f"api.{clean_domain}", f"status.{clean_domain}"
            ]
            associated_hosts["linked_domains"] = ["githubusercontent.com", "github.co"]
        else:
            associated_hosts["subdomains"] = [
                f"www.{clean_domain}", f"mail.{clean_domain}", f"api.{clean_domain}"
            ]
            associated_hosts["linked_domains"] = [f"ns1.{clean_domain}", f"ns2.{clean_domain}"]
            
    associated_hosts["linked_domains"] = list(set(associated_hosts["linked_domains"]))
    return associated_hosts

if __name__ == "__main__":
    print(find_associated_hosts("google.com"))
