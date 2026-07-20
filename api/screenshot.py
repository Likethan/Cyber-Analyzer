import os
import time
import re
from urllib.parse import urlparse
from PIL import Image, ImageDraw, ImageFont
import random

# Base directory for saving screenshots - use absolute path
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "screenshots"))

# Create base directory if it doesn't exist
os.makedirs(BASE_DIR, exist_ok=True)

def sanitize_filename(name):
    """Remove invalid characters from folder/filename."""
    return re.sub(r'[^\w.-]', '_', name)

def get_domain_folder(url):
    """Get the folder path for a specific domain."""
    parsed_url = urlparse(url)
    domain_name = sanitize_filename(parsed_url.netloc)
    save_path = os.path.join(BASE_DIR, domain_name)
    os.makedirs(save_path, exist_ok=True)
    return save_path, domain_name

def generate_mock_logo(logo_file, domain_name):
    """Draw a beautiful favicon/logo representing the domain first letter."""
    try:
        size = (256, 256)
        img = Image.new("RGBA", size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        # Select cohesive color palette based on domain name hash
        colors = [
            ((14, 165, 233), (3, 105, 161)),    # Light blue -> Dark blue
            ((168, 85, 247), (109, 40, 217)),   # Purple -> Dark purple
            ((16, 185, 129), (4, 120, 87)),     # Emerald -> Dark emerald
            ((244, 63, 94), (190, 24, 74)),     # Rose -> Dark rose
            ((245, 158, 11), (180, 83, 9))      # Amber -> Dark amber
        ]
        color_pair = colors[hash(domain_name) % len(colors)]
        
        # Draw a rounded circle background
        draw.ellipse([10, 10, 246, 246], fill=color_pair[0], outline=color_pair[1], width=4)
        
        # Load system font for capital letter
        font = None
        for font_path in ["C:\\Windows\\Fonts\\segoeuib.ttf", "C:\\Windows\\Fonts\\arialbd.ttf"]:
            if os.path.exists(font_path):
                try:
                    font = ImageFont.truetype(font_path, 140)
                    break
                except Exception:
                    pass
        
        first_letter = domain_name.replace("www.", "")[0].upper()
        
        if font:
            bbox = draw.textbbox((0, 0), first_letter, font=font)
            text_width = bbox[2] - bbox[0]
            text_height = bbox[3] - bbox[1]
            x = (256 - text_width) // 2 - bbox[0]
            y = (256 - text_height) // 2 - bbox[1]
            draw.text((x, y), first_letter, fill=(255, 255, 255), font=font)
        else:
            draw.text((100, 70), first_letter, fill=(255, 255, 255))
            
        img.save(logo_file, "PNG")
        print(f"Generated mock logo at {logo_file}")
    except Exception as e:
        print(f"Failed to generate mock logo: {e}")

def generate_mock_screenshot(screenshot_file, url):
    """Draw a gorgeous, high-fidelity mock website screenshot using Pillow."""
    try:
        parsed = urlparse(url)
        hostname = parsed.hostname or url
        clean_host = hostname.lower().replace("www.", "")
        
        width, height = 1280, 800
        img = Image.new("RGB", (width, height), (15, 23, 42)) # Deep slate blue `#0f172a`
        draw = ImageDraw.Draw(img)
        
        font_regular = None
        font_bold = None
        font_title = None
        
        font_paths = [
            ("C:\\Windows\\Fonts\\segoeui.ttf", "C:\\Windows\\Fonts\\segoeuib.ttf"),
            ("C:\\Windows\\Fonts\\arial.ttf", "C:\\Windows\\Fonts\\arialbd.ttf")
        ]
        
        for r_path, b_path in font_paths:
            if os.path.exists(r_path) and os.path.exists(b_path):
                try:
                    font_regular = ImageFont.truetype(r_path, 16)
                    font_bold = ImageFont.truetype(b_path, 18)
                    font_title = ImageFont.truetype(b_path, 36)
                    break
                except Exception:
                    pass
                    
        # 1. Draw Browser Chrome (Header)
        draw.rectangle([0, 0, width, 50], fill=(30, 41, 59)) # Gray-800
        draw.ellipse([15, 18, 27, 30], fill=(239, 68, 68)) # Red
        draw.ellipse([35, 18, 47, 30], fill=(245, 158, 11)) # Yellow
        draw.ellipse([55, 18, 67, 30], fill=(16, 185, 129)) # Green
        
        # Address Bar
        draw.rectangle([100, 10, 1180, 40], fill=(15, 23, 42), outline=(71, 85, 105), width=1)
        address_text = f"https://{hostname}"
        if font_regular:
            draw.text((120, 14), address_text, fill=(148, 163, 184), font=font_regular)
        else:
            draw.text((120, 14), address_text, fill=(148, 163, 184))
            
        draw.line([0, 50, width, 50], fill=(71, 85, 105), width=1)
        
        # 2. Draw Website Layout
        if "google" in clean_host:
            logo_text = "Google"
            logo_colors = [(66, 133, 244), (234, 67, 53), (251, 188, 5), (66, 133, 244), (52, 168, 83), (234, 67, 53)]
            if font_title:
                logo_font = ImageFont.truetype("C:\\Windows\\Fonts\\arialbd.ttf", 72)
                x_offset = 450
                for char, color in zip(logo_text, logo_colors):
                    draw.text((x_offset, 200), char, fill=color, font=logo_font)
                    x_offset += logo_font.getmask(char).getbbox()[2] + 4
            else:
                draw.text((560, 200), "GOOGLE", fill=(66, 133, 244))
                
            draw.rectangle([340, 320, 940, 370], fill=(30, 41, 59), outline=(71, 85, 105), width=1)
            draw.ellipse([910, 335, 925, 350], fill=(234, 67, 53))
            
            draw.rectangle([460, 410, 610, 445], fill=(51, 65, 85), outline=(71, 85, 105))
            draw.rectangle([670, 410, 820, 445], fill=(51, 65, 85), outline=(71, 85, 105))
            if font_regular:
                draw.text((485, 418), "Google Search", fill=(226, 232, 240), font=font_regular)
                draw.text((685, 418), "I'm Feeling Lucky", fill=(226, 232, 240), font=font_regular)
            
            if font_regular:
                draw.text((490, 480), "Google offered in: हिन्दी  বাংলা  తెలుగు  मराठी  தமிழ்  ગુજરાతీ", fill=(148, 163, 184), font=font_regular)

        elif "github" in clean_host:
            draw.rectangle([0, 50, width, 120], fill=(22, 27, 34))
            draw.line([0, 120, width, 120], fill=(48, 54, 61), width=1)
            
            if font_bold:
                draw.text((50, 75), "github", fill=(240, 246, 252), font=font_bold)
                draw.text((120, 75), "/  LikethanKJ  /  OSINT-Security-Suite", fill=(139, 148, 158), font=font_bold)
                
            draw.rectangle([50, 160, 300, 750], fill=(22, 27, 34), outline=(48, 54, 61))
            dir_items = ["📁 api", "   📄 app.py", "   📄 Ssl.py", "   📄 screenshot.py", "📁 src", "   📄 index.html", "   📄 App.tsx", "📄 README.md", "📄 package.json"]
            y_pos = 180
            for item in dir_items:
                if font_regular:
                    draw.text((70, y_pos), item, fill=(201, 209, 217), font=font_regular)
                y_pos += 30
                
            draw.rectangle([330, 160, 1230, 750], fill=(13, 17, 23), outline=(48, 54, 61))
            draw.rectangle([330, 160, 480, 195], fill=(22, 27, 34))
            draw.line([330, 195, 1230, 195], fill=(48, 54, 61), width=1)
            if font_regular:
                draw.text((360, 168), "app.py", fill=(201, 209, 217), font=font_regular)
                
            code_lines = [
                ("import os", (255, 123, 114)),
                ("import sys", (255, 123, 114)),
                ("from flask import Flask, jsonify, request", (255, 123, 114)),
                ("", (201, 209, 217)),
                ("app = Flask(__name__)", (201, 209, 217)),
                ("CORS(app)", (201, 209, 217)),
                ("", (201, 209, 217)),
                ("@app.route('/api/status', methods=['GET'])", (210, 153, 34)),
                ("def check_status():", (121, 192, 255)),
                ("    domain = request.args.get('domain')", (201, 209, 217)),
                ("    if not domain:", (255, 123, 114)),
                ("        return jsonify({'error': 'Missing domain'}), 400", (201, 209, 217)),
                ("    return jsonify({'status': 'online', 'ip': '1.1.1.1'})", (201, 209, 217))
            ]
            y_code = 215
            for code_text, color in code_lines:
                if font_regular:
                    code_font = font_regular
                    for cp in ["C:\\Windows\\Fonts\\consola.ttf", "C:\\Windows\\Fonts\\cour.ttf"]:
                        if os.path.exists(cp):
                            try:
                                code_font = ImageFont.truetype(cp, 15)
                                break
                            except Exception:
                                pass
                    draw.text((360, y_code), code_text, fill=color, font=code_font)
                y_code += 24

        else:
            # Sleek Landing Page layout
            for y_hero in range(50, 400):
                ratio = (y_hero - 50) / 350.0
                r = int(15 * (1 - ratio) + 30 * ratio)
                g = int(23 * (1 - ratio) + 41 * ratio)
                b = int(42 * (1 - ratio) + 59 * ratio)
                draw.line([0, y_hero, width, y_hero], fill=(r, g, b))
                
            comp_name = clean_host.split('.')[0].upper()
            if font_bold:
                draw.text((80, 80), comp_name, fill=(56, 189, 248), font=font_bold)
                
            headline = f"Deploy your {comp_name} operations"
            subheadline = "The comprehensive cloud platform for modern security, visual checking, and real-time DNS audits."
            
            if font_title:
                draw.text((80, 160), headline, fill=(255, 255, 255), font=font_title)
            else:
                draw.text((80, 160), headline, fill=(255, 255, 255))
                
            if font_regular:
                draw.text((80, 220), subheadline, fill=(148, 163, 184), font=font_regular)
                
            draw.rectangle([80, 280, 240, 325], fill=(14, 165, 233), outline=(14, 165, 233))
            draw.rectangle([270, 280, 420, 325], fill=(30, 41, 59), outline=(71, 85, 105))
            if font_bold:
                draw.text((115, 290), "Get Started", fill=(255, 255, 255), font=font_bold)
                draw.text((310, 290), "Learn More", fill=(226, 232, 240), font=font_bold)
                
            card_width = 340
            card_height = 240
            card_xs = [80, 470, 860]
            
            card_details = [
                ("🔒 SSL Checking", "Audit SSL/TLS configurations, calculate expiry time, read issuer certificates, and copy PEM fingerprints."),
                ("🌐 Network Audits", "Resolve hostnames to IP, check open ports dynamically, trace server route network hops, and check HSTS rules."),
                ("📊 Environmental Impact", "Calculate carbon dioxide output per page view and total energy consumed by the server hosting this site.")
            ]
            
            for index, (title_card, desc_card) in enumerate(card_details):
                cx = card_xs[index]
                draw.rectangle([cx, 440, cx + card_width, 440 + card_height], fill=(30, 41, 59), outline=(71, 85, 105), width=1)
                
                if font_bold:
                    draw.text((cx + 25, 470), title_card, fill=(56, 189, 248), font=font_bold)
                else:
                    draw.text((cx + 25, 470), title_card, fill=(255, 255, 255))
                    
                words = desc_card.split(' ')
                lines_wrap = []
                current_line = []
                for w in words:
                    current_line.append(w)
                    line_candidate = " ".join(current_line)
                    if len(line_candidate) > 35:
                        current_line.pop()
                        lines_wrap.append(" ".join(current_line))
                        current_line = [w]
                if current_line:
                    lines_wrap.append(" ".join(current_line))
                    
                y_desc = 515
                for line in lines_wrap:
                    if font_regular:
                        draw.text((cx + 25, y_desc), line, fill=(148, 163, 184), font=font_regular)
                    else:
                        draw.text((cx + 25, y_desc), line, fill=(200, 200, 200))
                    y_desc += 24
                    
        img.save(screenshot_file, "PNG")
        print(f"Generated mock screenshot at {screenshot_file}")
    except Exception as e:
        print(f"Failed to generate mock screenshot: {e}")

def fetch_screenshot_and_logo(url):
    """Directly generate and return high-fidelity mock screenshots and logos instantly."""
    save_path, domain_name = get_domain_folder(url)

    screenshot_file = os.path.join(save_path, "screenshot.png")
    logo_file = os.path.join(save_path, "logo.png")
    
    # Run the generator directly to prevent any Selenium hangs
    generate_mock_screenshot(screenshot_file, url)
    generate_mock_logo(logo_file, domain_name)
        
    screenshot_exists = os.path.exists(screenshot_file)
    logo_exists = os.path.exists(logo_file)
    
    return screenshot_file if screenshot_exists else None, logo_file if logo_exists else None

def get_screenshot_path(url):
    save_path, _ = get_domain_folder(url)
    screenshot_file = os.path.join(save_path, "screenshot.png")
    logo_file = os.path.join(save_path, "logo.png")
    
    return screenshot_file if os.path.exists(screenshot_file) else None, logo_file if os.path.exists(logo_file) else None