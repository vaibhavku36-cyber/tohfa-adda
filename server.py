#!/usr/bin/env python3
"""
Tohfa Adda — Full-Stack Studio Storefront & Admin Backend (Python Stdlib + SQLite)
Runs locally on port 4173 (or PORT env var) with zero third-party dependencies.
"""

import base64
import hashlib
import hmac
import json
import mimetypes
import os
import re
import secrets
import sqlite3
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from http import cookies
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = Path(os.environ.get("TOHFA_DATA_DIR", str(BASE_DIR / "data")))
UPLOADS_DIR = Path(os.environ.get("TOHFA_UPLOADS_DIR", str(BASE_DIR / "assets" / "uploads")))
DB_PATH = DATA_DIR / "tohfa.db"
SECRET_PATH = DATA_DIR / ".session_secret"

HOST = os.environ.get("HOST", "0.0.0.0")
PORT = int(os.environ.get("PORT", "4173"))
RAZORPAY_KEY_ID = os.environ.get("RAZORPAY_KEY_ID", "").strip()
RAZORPAY_KEY_SECRET = os.environ.get("RAZORPAY_KEY_SECRET", "").strip()
DEFAULT_ADMIN_EMAIL = os.environ.get("TOHFA_ADMIN_EMAIL", "admin@tohfaadda.in").strip().lower()
DEFAULT_ADMIN_PASSWORD = os.environ.get("TOHFA_ADMIN_PASSWORD", "Tohfa@2026")

SEED_PRODUCTS = [
    {
        "id": "ladoo-candle",
        "name": "Ladoo Candle",
        "category": "candles",
        "bestseller": True,
        "in_stock": True,
        "price": 119,
        "mrp": 199,
        "tag": "Bestseller",
        "desc": "Hand-sculpted saffron motichoor ladoo candles finished with edible-style silver varq foil and packaged in mithai gift boxes.",
        "highlights": ["Warm saffron & cardamom festive scent", "Hand-poured soy wax blend", "Ready-to-gift mithai box packaging"],
        "img": "./assets/originals/ladoo-candle.jpg",
    },
    {
        "id": "dreamy-daisy",
        "name": "Dreamy Daisy",
        "category": "candles",
        "bestseller": True,
        "in_stock": True,
        "price": 60,
        "mrp": 99,
        "tag": "Bestseller",
        "desc": "Delicate hand-poured daisy flower candle—ideal as festive return favours, hamper fillers, or bedside table accents.",
        "highlights": ["Soft vanilla bloom fragrance", "Compact sculpted floral silhouette", "Bulk-friendly for wedding & event favours"],
        "img": "./assets/originals/dreamy-daisy.jpg",
    },
    {
        "id": "bloom-veil",
        "name": "Bloom Veil",
        "category": "candles",
        "bestseller": True,
        "in_stock": True,
        "price": 449,
        "mrp": 549,
        "tag": "Bestseller",
        "desc": "Signature Lucia botanical jar candle with layered rose petals, soft white musk notes, and a long clean soy burn.",
        "highlights": ["Damask rose & white musk aroma", "Reusable frosted glass vessel", "35+ hours clean burn time"],
        "img": "./assets/originals/bloom-veil.jpg",
    },
    {
        "id": "iced-latte",
        "name": "Iced Latte Candle",
        "category": "candles",
        "bestseller": True,
        "in_stock": True,
        "price": 449,
        "mrp": 549,
        "tag": "Bestseller",
        "desc": "Glass iced-coffee candle layered with whipped cream swirl wax and freshly roasted espresso aroma.",
        "highlights": ["Roasted coffee & sweet cream scent", "Served in ribbed iced-latte glass", "Aesthetic desk & cafe decor piece"],
        "img": "./assets/originals/iced-latte.jpg",
    },
    {
        "id": "masala-chai",
        "name": "Masala Chai Candle",
        "category": "candles",
        "bestseller": True,
        "in_stock": True,
        "price": 199,
        "mrp": 249,
        "tag": "Bestseller",
        "desc": "Warm spiced cardamom, crushed ginger, and milky Assam chai fragrance poured in an artisanal cup.",
        "highlights": ["Authentic elaichi & adrak chai notes", "Cozy monsoon & winter evening scent", "Hand-poured in Varanasi"],
        "img": "./assets/originals/masala-chai.jpg",
    },
    {
        "id": "strawberry-jam",
        "name": "Strawberry Jam Candle",
        "category": "candles",
        "bestseller": True,
        "in_stock": True,
        "price": 349,
        "mrp": 449,
        "tag": "Bestseller",
        "desc": "Playful dessert-jar candle topped with berry wax swirls and sweet sun-ripened strawberry scent.",
        "highlights": ["Sweet strawberry & vanilla cream notes", "Dessert-jar collectible glass", "Great birthday & return gift"],
        "img": "./assets/originals/strawberry-jam-candle.jpg",
    },
    {
        "id": "teddy-bear",
        "name": "Teddy Bear Candle",
        "category": "candles",
        "bestseller": True,
        "in_stock": True,
        "price": 150,
        "mrp": 199,
        "tag": "Bestseller",
        "desc": "Cute sculpted teddy bear candle—a favourite for birthdays, baby showers, and personalised gift boxes.",
        "highlights": ["Soft baby-powder & vanilla scent", "Intricate sculpted bear detailing", "Gift-wrapped safely for transit"],
        "img": "./assets/originals/teddy-bear-candle.jpg",
    },
    {
        "id": "spidey-small",
        "name": "Spider-Man Special Hamper (Small)",
        "category": "hampers",
        "bestseller": False,
        "in_stock": True,
        "price": 999,
        "mrp": 1499,
        "tag": "Collector",
        "desc": "Curated Spider-Man themed hamper featuring a scented candle, custom calendar, Marvel keychain, chocolates & keepsake card.",
        "highlights": ["Custom Spider-Man desk calendar & card", "Marbled jar candle + Marvel keychain", "Packed in signature kraft gift box"],
        "img": "./assets/originals/spidey-hamper-small.jpg",
    },
    {
        "id": "spidey-large",
        "name": "Spider-Man Special Hamper (Large)",
        "category": "hampers",
        "bestseller": False,
        "in_stock": True,
        "price": 1499,
        "mrp": 1999,
        "tag": "Deluxe Box",
        "desc": "Our ultimate Spider-Man collector box with Daily Wishes birthday paper, crochet tulip bouquet, Bella Vita fragrance, marbled candle & KitKat Pops.",
        "highlights": ["Includes Daily Wishes custom birthday issue", "Handmade Spider-Man crochet tulip bouquet", "Bella Vita fragrance + KitKat Pops + calendar"],
        "img": "./assets/originals/spidey-hamper-large.jpg",
    },
    {
        "id": "sunflower-hamper",
        "name": "Sunflower Themed Hamper (Large)",
        "category": "hampers",
        "bestseller": False,
        "in_stock": True,
        "price": 999,
        "mrp": 1199,
        "tag": "Curated",
        "desc": "Bright sunflower gifting box packed with floral candles, keepsake greeting card, gourmet treats & satin ribbon.",
        "highlights": ["Sunflower-inspired artisanal candle set", "Customisable greeting note card", "Satin-ribboned keepsake box"],
        "img": "./assets/originals/sunflower-hamper-large.jpg",
    },
    {
        "id": "custom-magazine",
        "name": "Personalised Magazine",
        "category": "magazines",
        "bestseller": False,
        "in_stock": True,
        "price": 449,
        "mrp": 599,
        "tag": "Signature",
        "desc": "Custom Vogue-style keepsake magazine printed on thick glossy stock with your photos, personal notes & scannable QR code.",
        "highlights": ["16 glossy editorial pages customised for you", "Digital proof shared on WhatsApp before print", "Add Spotify / video QR code on cover"],
        "img": "./assets/originals/personalized-magazine.jpg",
    },
    {
        "id": "spidey-magazine",
        "name": "Customised Spider-Man Magazine",
        "category": "magazines",
        "bestseller": False,
        "in_stock": True,
        "price": 599,
        "mrp": 749,
        "tag": "Fan Edition",
        "desc": "Daily Wishes Spider-Man birthday magazine personalized with your friend’s photos, comic headlines & custom wishes.",
        "highlights": ["Front-page Daily Wishes custom layout", "Ideal for birthdays & Spider-Man fans", "WhatsApp proof approval before dispatch"],
        "img": "./assets/originals/spidey-magazine.jpg",
    },
    {
        "id": "spidey-card",
        "name": "Customised Spider-Man Card",
        "category": "magazines",
        "bestseller": False,
        "in_stock": True,
        "price": 149,
        "mrp": 199,
        "tag": "Custom Card",
        "desc": "Heavy-cardstock Spider-Man themed birthday/celebration greeting card customized with your photo and personal message.",
        "highlights": ["Matte 350 GSM cardstock print", "Includes matching envelope", "Custom photo + message inside"],
        "img": "./assets/originals/spidey-card.jpg",
    },
    {
        "id": "sunflower-crochet",
        "name": "Sunflower Crochet Bouquet",
        "category": "crochet",
        "bestseller": False,
        "in_stock": True,
        "price": 399,
        "mrp": 549,
        "tag": "Forever Bloom",
        "desc": "Hand-knitted sunflower crochet bouquet wrapped in vintage newsprint paper and finished with a satin ribbon.",
        "highlights": ["100% hand-crocheted soft yarn", "Never wilts—forever keepsake bloom", "Wrapped in aesthetic vintage kraft paper"],
        "img": "./assets/originals/sunflower-crochet.jpg",
    },
    {
        "id": "spidey-crochet",
        "name": "Spider-Man Crochet Tulip Bouquet",
        "category": "crochet",
        "bestseller": False,
        "in_stock": True,
        "price": 399,
        "mrp": 449,
        "tag": "Fan Fav",
        "desc": "Handcrafted Spider-Man & white crochet tulip bouquet that pairs perfectly with our Spidey hampers or stands alone.",
        "highlights": ["Custom Spidey-eyes + white tulip crochet", "Wrapped in aesthetic newsprint & ribbon", "Lightweight pan-India shipping"],
        "img": "./assets/originals/spidey-tulip-crochet.jpg",
    },
]

SEED_COUPONS = [
    {"code": "TOHFA10", "type": "percent", "value": 10, "min_subtotal": 0, "label": "10% OFF (TOHFA10)", "active": 1},
    {"code": "FESTIVE50", "type": "flat", "value": 50, "min_subtotal": 499, "label": "₹50 OFF on ₹499+ (FESTIVE50)", "active": 1},
]

SEED_SETTINGS = {
    "free_shipping_above": "599",
    "shipping_fee": "49",
    "whatsapp_number": "919214090729",
    "announcement_text": "Festive Edition Live • Free Pan-India Shipping ₹599+ • Hand-Poured in Varanasi • Code TOHFA10 for 10% OFF",
}

SEED_HOMEPAGE = {
    "heroSlides": {
        "festive": {
            "theme": "festive",
            "tag": "Diwali Special",
            "headline": "Diwali <em>Special</em> — lights, ladoos &amp; warmth.",
            "subcopy": "Explore our festive range of saffron Ladoo candles, floral tealights, and thoughtful Diwali hampers crafted for your loved ones.",
            "cta": "Explore All Products",
            "ctaHref": "./catalog.html",
            "mainImg": "./assets/originals/ladoo-candle.jpg",
            "floatImg": "./assets/originals/dreamy-daisy.jpg",
            "kicker": "BESTSELLER",
            "title": "Ladoo Candle",
            "price": 119,
            "prodId": "ladoo-candle",
        },
        "spidey": {
            "theme": "spidey",
            "tag": "Spider-Man Hamper",
            "headline": "Spidey <em>Special</em> — curated for Marvel fans.",
            "subcopy": "Includes Daily Wishes birthday paper, Spider-Man calendar, crochet tulips, Bella Vita perfume, jar candle & Marvel keychain.",
            "cta": "Shop Spidey Hampers",
            "ctaHref": "./catalog.html?cat=hampers",
            "mainImg": "./assets/originals/spidey-story.jpg",
            "floatImg": "./assets/originals/spidey-hamper-large.jpg",
            "kicker": "COLLECTOR EDITION",
            "title": "Spidey Special Hamper",
            "price": 999,
            "prodId": "spidey-small",
        },
        "lucia": {
            "theme": "lucia",
            "tag": "Lucia Candles",
            "headline": "Lucia <em>Candles</em> — hand-poured in small batches.",
            "subcopy": "Aromatic dessert jars and botanical wax blooms inspired by masala chai, iced lattes, strawberries, and fresh daisies.",
            "cta": "Explore Lucia Candles",
            "ctaHref": "./catalog.html?cat=candles",
            "mainImg": "./assets/originals/bloom-veil.jpg",
            "floatImg": "./assets/originals/iced-latte.jpg",
            "kicker": "SMALL-BATCH POUR",
            "title": "Bloom Veil",
            "price": 449,
            "prodId": "bloom-veil",
        },
    },
    "twoUpCards": [
        {
            "tag": "Hand-Poured Soy Wax",
            "title": "Lucia Candles",
            "desc": "Dessert jars, floral tealights & aromatic blends starting at ₹60.",
            "cta": "Explore Candles",
            "href": "./catalog.html?cat=candles",
            "img": "./assets/originals/bloom-veil.jpg",
        },
        {
            "tag": "Curated Gift Boxes",
            "title": "Thoughtful Gifting",
            "desc": "Ready-to-gift hampers packed with keepsakes, flowers & treats.",
            "cta": "Explore Hampers",
            "href": "./catalog.html?cat=hampers",
            "img": "./assets/originals/sunflower-hamper-large.jpg",
        },
    ],
    "spideyFeatureImg": "./assets/originals/spidey-story.jpg",
    "heroRating": "5.0 ★ Google Rated · 1,000+ Orders",
    "perfectIntro": {
        "kicker": "Your One-Stop Gifting Point",
        "heading": "Perfect Gifting",
        "lead": "With our exclusive range of gifts, hampers, and scented candles collection—handcrafted in Varanasi to make every unboxing unforgettable.",
        "ctaText": "Find the Perfect Gift",
        "ctaHref": "./catalog.html",
    },
    "orbitHeader": {
        "kicker": "Signature Showcase",
        "heading": "Explore Our Craft in 360°",
        "sub": "Rotate the showcase or select any creation below to view full details and custom options.",
    },
    "arrivalsHeader": {
        "kicker": "Featured Bestsellers",
        "heading": "New Arrivals",
        "ctaText": "View All →",
    },
    "guideHeader": {
        "kicker": "The Gifting Guide",
        "heading": "Choose their vibe.",
        "desc": "Select an occasion to reveal our recommended gift—crafted in small batches in Varanasi.",
    },
    "spideyFeature": {
        "kicker": "Limited Collector Feature",
        "heading": "Spidey Special",
        "lead": "Celebrating Spider-Man fandom with a hand-curated hamper built from scratch—combining cozy artisanal craft with playful superhero merch.",
        "floatTag": "Inside: 7+ Fan Collectibles",
        "bullets": [
            "Daily Wishes Spider-Man Birthday Issue",
            "Custom Character Desk Calendar & Keychain",
            "Hand-Poured Marbled Jar Candle + Crochet Tulip Bouquet",
            "Bella Vita Fragrance + KitKat Pops & Custom Note",
        ],
        "btn1Text": "View Small Hamper (₹999)",
        "btn1Href": "./product.html?id=spidey-small",
        "btn2Text": "View Large Hamper (₹1,499)",
        "btn2Href": "./product.html?id=spidey-large",
        "img": "./assets/originals/spidey-story.jpg",
    },
    "lookbookHeader": {
        "kicker": "Look Book • Custom Magazine",
        "heading": "Personalise your very own glossy magazine.",
        "desc": "Switch between our original Vogue Raksha Bandhan issue, Daily Wishes Spider-Man edition, or Customised Spidey Card, and preview your custom cover line live.",
    },
    "corporate": {
        "kicker": "Gifting Partner • @thevetoconclave",
        "heading": "Corporate, Conclave & Wedding Bulk Orders",
        "desc": "From university conclaves to festive corporate hampers and wedding favours, we craft 15 to 500+ custom-labelled candles and gift boxes dispatched straight from Varanasi.",
        "ctaText": "Get Bulk Quote on WhatsApp",
    },
    "flexin": {
        "kicker": "@tohfa.adda • 1,000+ Orders Delivered",
        "heading": "Who's Flexin'",
        "cards": [
            {"caption": "Laddoo Candles", "href": "./product.html?id=ladoo-candle", "img": "./assets/originals/ladoo-candle.jpg"},
            {"caption": "Dreamy Daisy", "href": "./product.html?id=dreamy-daisy", "img": "./assets/originals/dreamy-daisy.jpg"},
            {"caption": "Spidey Special", "href": "./product.html?id=spidey-large", "img": "./assets/originals/spidey-story.jpg"},
            {"caption": "Dessert Jars", "href": "./product.html?id=strawberry-jam", "img": "./assets/originals/strawberry-jam-candle.jpg"},
            {"caption": "Masala Chai", "href": "./product.html?id=masala-chai", "img": "./assets/originals/masala-chai.jpg"},
            {"caption": "Crochet Blooms", "href": "./product.html?id=spidey-crochet", "img": "./assets/originals/spidey-tulip-crochet.jpg"},
        ],
    },
    "reviewsSection": {
        "kicker": "5.0 Rating from Verified Buyers",
        "heading": "Our Google Reviews",
        "score": "5.0",
        "scoreLabel": "★★★★★ Google Verified",
        "items": [
            {"quote": "\"Candle itna accha ki mujhe ab uski aadat ho gaii hai — the fragrance feels so soothing every evening.\"", "author": "Tkg Kumar", "meta": "11 Sept 2026 • Google"},
            {"quote": "\"Great place for gifts, they provide what they mentioned and everything is high quality and thoughtfully packed.\"", "author": "Gagan Prakash", "meta": "06 Sept 2026 • Google"},
            {"quote": "\"Good work! Ordered custom candles and gift hampers—super helpful support and on-time delivery.\"", "author": "Gaurav Arts", "meta": "11 Sept 2026 • Google"},
        ],
    },
    "tickers": [
        "NEW ANNOUNCEMENT — SPIDER-MAN HAMPER IS LIVE NOW!",
        "SPECIAL CUSTOMISED GIFTS SO THAT YOU MAKE THEM FEEL SPECIAL!",
        "BEAUTIFUL CUSTOMISED MAGAZINE FOR YOUR SPECIAL ONE!",
        "TOHFA ADDA — YOUR ONE-STOP GIFTING POINT!",
    ],
    "floatingDrop": {
        "visible": True,
        "label": "Featured Drop",
        "title": "Ladoo Candle • ₹119",
        "img": "./assets/originals/ladoo-candle.jpg",
        "href": "./product.html?id=ladoo-candle",
    },
    "visibility": {
        "perfectGifting": True,
        "orbitGallery": True,
        "newArrivals": True,
        "giftingGuide": True,
        "spideySpecial": True,
        "lookbook": True,
        "corporate": True,
        "whosFlexin": True,
        "reviews": True,
        "floatingDrop": True,
    },
    "orbitItems": [
        {"id": "ladoo-candle", "pillLabel": "Ladoo Candle", "title": "Ladoo Candle", "tag": "Bestseller • ₹119", "img": "./assets/originals/ladoo-candle.jpg"},
        {"id": "spidey-small", "pillLabel": "Spidey Hamper", "title": "Spidey Special Hamper", "tag": "Collector • ₹999", "img": "./assets/originals/spidey-story.jpg"},
        {"id": "dreamy-daisy", "pillLabel": "Dreamy Daisy", "title": "Dreamy Daisy Candle", "tag": "Bestseller • ₹60", "img": "./assets/originals/dreamy-daisy.jpg"},
        {"id": "iced-latte", "pillLabel": "Iced Latte", "title": "Iced Latte Candle", "tag": "Trending • ₹449", "img": "./assets/originals/iced-latte.jpg"},
        {"id": "custom-magazine", "pillLabel": "Vogue Magazine", "title": "Vogue Personalised Magazine", "tag": "Custom Print • ₹449", "img": "./assets/originals/personalized-magazine.jpg"},
        {"id": "sunflower-crochet", "pillLabel": "Crochet Bouquet", "title": "Sunflower Crochet Bouquet", "tag": "Forever Bloom • ₹399", "img": "./assets/originals/sunflower-crochet.jpg"},
    ],
    "orbitAutoSpin": True,
    "orbitSpinSpeed": 0.0012,
}

SEED_SITE = {
    "brandName": "Tohfa Adda",
    "brandTagline": "Your One-Stop Gifting Point",
    "addressLine": "Varanasi, Uttar Pradesh — 221005",
    "phoneDisplay": "+91 9214090729",
    "instagramUrl": "https://www.instagram.com/tohfa.adda?igsh=dGVicjN0eThpZzM4",
    "footerWordmark": "TOHFA ADDA",
    "footerCredit": "© 2026 Tohfa Adda • Handcrafted in Varanasi",
    "footerPayments": "We Accept: UPI • GPay • BHIM • VISA • Mastercard • NetBanking",
    "codEnabled": True,
    "wrapOptions": ["Maroon Wax Seal", "Gold Foil Tag", "Satin Ribbon Wrap"],
    "policies": {
        "termsTitle": "Payment & Shipping Terms",
        "termsBody": "Online Prepaid & COD Policy: Cash on Delivery (COD) is available on standard scented candles, crochet bouquets, and non-custom hampers. Personalised Magazines, Custom Cards, and custom-note gifts require Online Prepaid payment (UPI, GPay, Cards, or NetBanking).\n\nShipping: Enjoy free pan-India shipping on orders above ₹599 (₹49 flat shipping below ₹599). Orders dispatch from Varanasi (221005) within 24–48 hours (custom magazines ship after digital proof approval).",
        "returnsTitle": "Return & Damage Policy",
        "returnsBody": "Because candles and custom magazines are handcrafted to order, we accept replacements or refunds for items damaged in transit when an unboxing video is shared within 24 hours of delivery on WhatsApp (+91 9214090729).",
        "privacyTitle": "Privacy Policy",
        "privacyBody": "Tohfa Adda collects your shipping address, phone number, and custom magazine photos solely to craft and deliver your order. Customer photographs submitted for personalised magazines are deleted after printing and dispatch and are never shared with third parties.",
    },
}

DB_LOCK = threading.Lock()


def get_session_secret() -> bytes:
    env_sec = os.environ.get("TOHFA_SESSION_SECRET", "").strip()
    if env_sec:
        return env_sec.encode("utf-8")
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if SECRET_PATH.exists():
        return SECRET_PATH.read_text(encoding="utf-8").strip().encode("utf-8")
    raw = secrets.token_hex(32)
    SECRET_PATH.write_text(raw, encoding="utf-8")
    return raw.encode("utf-8")


SESSION_SECRET = get_session_secret()


def hash_password(password: str, salt_hex: str | None = None) -> tuple[str, str]:
    salt_bytes = bytes.fromhex(salt_hex) if salt_hex else secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt_bytes, 120_000)
    return digest.hex(), salt_bytes.hex()


def verify_password(password: str, expected_hash: str, salt_hex: str) -> bool:
    computed, _ = hash_password(password, salt_hex)
    return secrets.compare_digest(computed, expected_hash)


def sign_token(email: str, ttl_seconds: int = 7 * 86400) -> str:
    payload = json.dumps({"email": email, "exp": int(time.time()) + ttl_seconds}, separators=(",", ":")).encode("utf-8")
    b64 = base64.urlsafe_b64encode(payload).decode("ascii").rstrip("=")
    sig = hmac.new(SESSION_SECRET, b64.encode("ascii"), hashlib.sha256).hexdigest()
    return f"{b64}.{sig}"


def verify_token(token: str) -> str | None:
    try:
        b64, sig = token.split(".", 1)
        expected_sig = hmac.new(SESSION_SECRET, b64.encode("ascii"), hashlib.sha256).hexdigest()
        if not secrets.compare_digest(sig, expected_sig):
            return None
        padded = b64 + "=" * (-len(b64) % 4)
        data = json.loads(base64.urlsafe_b64decode(padded).decode("utf-8"))
        if int(data.get("exp", 0)) < int(time.time()):
            return None
        return str(data.get("email") or "")
    except Exception:
        return None


def get_db() -> sqlite3.Connection:
    conn = sqlite3.connect(str(DB_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


CONN = None


def init_db():
    global CONN
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    CONN = get_db()
    with DB_LOCK:
        CONN.execute("PRAGMA journal_mode=WAL;")
        CONN.executescript(
            """
            CREATE TABLE IF NOT EXISTS products (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                category TEXT NOT NULL,
                bestseller INTEGER NOT NULL DEFAULT 0,
                in_stock INTEGER NOT NULL DEFAULT 1,
                price INTEGER NOT NULL,
                mrp INTEGER NOT NULL,
                tag TEXT DEFAULT '',
                desc TEXT DEFAULT '',
                highlights_json TEXT DEFAULT '[]',
                img TEXT NOT NULL,
                sort_order INTEGER NOT NULL DEFAULT 0,
                updated_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS coupons (
                code TEXT PRIMARY KEY,
                type TEXT NOT NULL,
                value INTEGER NOT NULL,
                min_subtotal INTEGER NOT NULL DEFAULT 0,
                label TEXT NOT NULL,
                active INTEGER NOT NULL DEFAULT 1
            );
            CREATE TABLE IF NOT EXISTS store_settings (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_code TEXT UNIQUE NOT NULL,
                customer_name TEXT NOT NULL,
                phone TEXT NOT NULL,
                email TEXT DEFAULT '',
                address TEXT NOT NULL,
                city TEXT NOT NULL,
                state TEXT NOT NULL,
                pin TEXT NOT NULL,
                wrap_seal TEXT DEFAULT 'Maroon Wax Seal',
                gift_note TEXT DEFAULT '',
                items_json TEXT NOT NULL,
                subtotal INTEGER NOT NULL,
                discount INTEGER NOT NULL DEFAULT 0,
                shipping INTEGER NOT NULL DEFAULT 0,
                total INTEGER NOT NULL,
                coupon_code TEXT DEFAULT '',
                payment_method TEXT NOT NULL,
                payment_status TEXT NOT NULL,
                order_status TEXT NOT NULL,
                razorpay_order_id TEXT DEFAULT '',
                razorpay_payment_id TEXT DEFAULT '',
                created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS admin_users (
                email TEXT PRIMARY KEY,
                password_hash TEXT NOT NULL,
                salt TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );
            """
        )

        now = datetime.now(timezone.utc).isoformat()
        cnt = CONN.execute("SELECT COUNT(*) FROM products").fetchone()[0]
        if cnt == 0:
            for idx, p in enumerate(SEED_PRODUCTS):
                CONN.execute(
                    """
                    INSERT INTO products (id, name, category, bestseller, in_stock, price, mrp, tag, desc, highlights_json, img, sort_order, updated_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        p["id"],
                        p["name"],
                        p["category"],
                        1 if p["bestseller"] else 0,
                        1 if p["in_stock"] else 0,
                        int(p["price"]),
                        int(p["mrp"]),
                        p["tag"],
                        p["desc"],
                        json.dumps(p["highlights"]),
                        p["img"],
                        idx,
                        now,
                    ),
                )

        if CONN.execute("SELECT COUNT(*) FROM coupons").fetchone()[0] == 0:
            for cp in SEED_COUPONS:
                CONN.execute(
                    "INSERT INTO coupons (code, type, value, min_subtotal, label, active) VALUES (?, ?, ?, ?, ?, ?)",
                    (cp["code"], cp["type"], cp["value"], cp["min_subtotal"], cp["label"], cp["active"]),
                )

        for k, v in SEED_SETTINGS.items():
            CONN.execute("INSERT OR IGNORE INTO store_settings (key, value) VALUES (?, ?)", (k, v))
        CONN.execute(
            "INSERT OR IGNORE INTO store_settings (key, value) VALUES (?, ?)",
            ("homepage_config", json.dumps(SEED_HOMEPAGE, ensure_ascii=False)),
        )

        if CONN.execute("SELECT COUNT(*) FROM admin_users").fetchone()[0] == 0:
            pw_hash, salt_hex = hash_password(DEFAULT_ADMIN_PASSWORD)
            CONN.execute(
                "INSERT INTO admin_users (email, password_hash, salt, updated_at) VALUES (?, ?, ?, ?)",
                (DEFAULT_ADMIN_EMAIL, pw_hash, salt_hex, now),
            )
        CONN.commit()


def row_to_product(r: sqlite3.Row) -> dict:
    try:
        highlights = json.loads(r["highlights_json"] or "[]")
    except Exception:
        highlights = []
    return {
        "id": r["id"],
        "name": r["name"],
        "category": r["category"],
        "bestseller": bool(r["bestseller"]),
        "inStock": bool(r["in_stock"]),
        "price": int(r["price"]),
        "mrp": int(r["mrp"]),
        "tag": r["tag"] or "",
        "desc": r["desc"] or "",
        "highlights": highlights,
        "img": r["img"],
        "sortOrder": int(r["sort_order"]),
        "updatedAt": r["updated_at"],
    }


def get_settings_dict() -> dict:
    rows = CONN.execute("SELECT key, value FROM store_settings").fetchall()
    raw = {r["key"]: r["value"] for r in rows}
    return {
        "freeShippingAbove": int(raw.get("free_shipping_above", "599") or 599),
        "shippingFee": int(raw.get("shipping_fee", "49") or 49),
        "whatsappNumber": raw.get("whatsapp_number", "919214090729"),
        "announcementText": raw.get("announcement_text", SEED_SETTINGS["announcement_text"]),
        "razorpayEnabled": bool(RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET),
    }


def deep_merge_defaults(base: dict, override: dict) -> dict:
    out = json.loads(json.dumps(base))
    for k, v in (override or {}).items():
        if isinstance(v, dict) and isinstance(out.get(k), dict):
            out[k] = deep_merge_defaults(out[k], v)
        else:
            out[k] = v
    return out


def get_homepage_dict() -> dict:
    row = CONN.execute("SELECT value FROM store_settings WHERE key = 'homepage_config'").fetchone()
    if row:
        try:
            data = json.loads(row["value"])
            if isinstance(data, dict):
                return deep_merge_defaults(SEED_HOMEPAGE, data)
        except Exception:
            pass
    return json.loads(json.dumps(SEED_HOMEPAGE))


def get_site_dict() -> dict:
    row = CONN.execute("SELECT value FROM store_settings WHERE key = 'site_config'").fetchone()
    if row:
        try:
            data = json.loads(row["value"])
            if isinstance(data, dict):
                return deep_merge_defaults(SEED_SITE, data)
        except Exception:
            pass
    return json.loads(json.dumps(SEED_SITE))


def get_coupons_dict(active_only: bool = True) -> dict:
    q = "SELECT * FROM coupons" + (" WHERE active = 1" if active_only else "")
    rows = CONN.execute(q).fetchall()
    out = {}
    for r in rows:
        out[r["code"]] = {
            "code": r["code"],
            "type": r["type"],
            "value": int(r["value"]),
            "minSubtotal": int(r["min_subtotal"]),
            "label": r["label"],
            "active": bool(r["active"]),
        }
    return out


def resolve_cart_item_product(item_id: str, all_products: dict[str, dict]) -> dict | None:
    if item_id in all_products:
        return all_products[item_id]
    if item_id.startswith("mag-vogue-"):
        return all_products.get("custom-magazine")
    if item_id.startswith("mag-spidey-"):
        return all_products.get("spidey-magazine")
    if item_id.startswith("mag-card-"):
        return all_products.get("spidey-card")
    for pid in sorted(all_products.keys(), key=len, reverse=True):
        if item_id.startswith(pid + "-"):
            return all_products[pid]
    return None


def compute_authoritative_order(items: list[dict], coupon_code: str) -> tuple[list[dict], int, int, int, int, bool, str | None]:
    rows = CONN.execute("SELECT * FROM products").fetchall()
    prod_map = {r["id"]: row_to_product(r) for r in rows}
    settings = get_settings_dict()

    clean_items = []
    subtotal = 0
    has_custom = False

    for raw in items:
        raw_id = str(raw.get("id") or "").strip()
        qty = max(1, min(100, int(raw.get("qty") or 1)))
        prod = resolve_cart_item_product(raw_id, prod_map)
        if not prod:
            return [], 0, 0, 0, 0, False, f"Product not found: {raw_id}"
        if not prod["inStock"]:
            return [], 0, 0, 0, 0, False, f"'{prod['name']}' is currently out of stock."
        unit_price = prod["price"]
        display_name = str(raw.get("name") or prod["name"])[:180]
        if raw_id.startswith("mag-") or "(Note:" in display_name or prod["category"] == "magazines":
            has_custom = True
        subtotal += unit_price * qty
        clean_items.append(
            {
                "id": raw_id,
                "productId": prod["id"],
                "name": display_name,
                "price": unit_price,
                "qty": qty,
                "img": prod["img"],
            }
        )

    if not clean_items:
        return [], 0, 0, 0, 0, False, "Cart is empty."

    discount = 0
    code_up = (coupon_code or "").strip().upper()
    if code_up:
        cp = CONN.execute("SELECT * FROM coupons WHERE code = ? AND active = 1", (code_up,)).fetchone()
        if cp and subtotal >= int(cp["min_subtotal"]):
            if cp["type"] == "percent":
                discount = round((subtotal * int(cp["value"])) / 100)
            else:
                discount = min(subtotal, int(cp["value"]))

    after_disc = max(0, subtotal - discount)
    shipping = 0 if after_disc >= settings["freeShippingAbove"] else settings["shippingFee"]
    total = after_disc + shipping
    return clean_items, subtotal, discount, shipping, total, has_custom, None


def create_razorpay_order_remote(amount_paise: int, receipt: str) -> dict | None:
    if not (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET):
        return None
    auth = base64.b64encode(f"{RAZORPAY_KEY_ID}:{RAZORPAY_KEY_SECRET}".encode("utf-8")).decode("ascii")
    payload = json.dumps({"amount": amount_paise, "currency": "INR", "receipt": receipt}).encode("utf-8")
    req = urllib.request.Request(
        "https://api.razorpay.com/v1/orders",
        data=payload,
        headers={"Content-Type": "application/json", "Authorization": f"Basic {auth}"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as err:
        raise RuntimeError(f"Razorpay HTTP {err.code}: {err.read().decode('utf-8', 'ignore')}")


class TohfaHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def log_message(self, format, *args):
        print(f"[{self.client_address[0]}] {format % args}", flush=True)

    def send_json(self, status: int, data: dict, extra_headers: dict[str, str] | None = None):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        if extra_headers:
            for k, v in extra_headers.items():
                self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def read_json_body(self, max_bytes: int = 8 * 1024 * 1024) -> dict | None:
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return None
        if length <= 0 or length > max_bytes:
            return None
        raw = self.rfile.read(length)
        try:
            return json.loads(raw.decode("utf-8"))
        except Exception:
            return None

    def get_admin_email(self) -> str | None:
        cookie_hdr = self.headers.get("Cookie", "")
        if not cookie_hdr:
            return None
        c = cookies.SimpleCookie()
        c.load(cookie_hdr)
        if "tohfa_admin_session" not in c:
            return None
        return verify_token(c["tohfa_admin_session"].value)

    def require_admin(self) -> str | None:
        email = self.get_admin_email()
        if not email:
            self.send_json(401, {"error": "Unauthorized. Please log in as admin."})
            return None
        return email

    def translate_path(self, path: str) -> str:
        parsed = urllib.parse.urlsplit(path)
        clean_path = parsed.path
        if clean_path in ("/", ""):
            clean_path = "/index.html"
        elif clean_path in ("/admin", "/admin/"):
            clean_path = "/admin.html"
        elif clean_path in ("/checkout", "/checkout/"):
            clean_path = "/checkout.html"
        elif clean_path in ("/catalog", "/catalog/"):
            clean_path = "/catalog.html"
        # Block access to SQLite / internal data directory or server.py
        if clean_path.startswith("/data") or clean_path.endswith(".py") or clean_path.endswith(".db"):
            return str(BASE_DIR / "__nonexistent__")
        return super().translate_path(clean_path)

    def end_headers(self):
        # Ensure fresh JS/HTML during edits while letting images cache normally
        if self.path.endswith(".js") or self.path.endswith(".html") or self.path.endswith(".css"):
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlsplit(self.path)
        path = parsed.path

        if path == "/favicon.ico":
            self.send_response(204)
            self.end_headers()
            return

        if path.startswith("/assets/uploads/"):
            rel_name = os.path.basename(urllib.parse.unquote(path.split("/assets/uploads/", 1)[1]))
            target = (UPLOADS_DIR / rel_name).resolve()
            if rel_name and target.parent == UPLOADS_DIR.resolve() and target.is_file():
                ctype, _ = mimetypes.guess_type(str(target))
                raw = target.read_bytes()
                self.send_response(200)
                self.send_header("Content-Type", ctype or "application/octet-stream")
                self.send_header("Content-Length", str(len(raw)))
                self.send_header("Cache-Control", "public, max-age=86400")
                self.end_headers()
                self.wfile.write(raw)
                return
            self.send_error(404, "Upload not found")
            return

        if path == "/api/bootstrap":
            with DB_LOCK:
                rows = CONN.execute("SELECT * FROM products WHERE in_stock = 1 ORDER BY sort_order ASC, rowid ASC").fetchall()
                products = [row_to_product(r) for r in rows]
                coupons = get_coupons_dict(active_only=True)
                settings = get_settings_dict()
                homepage = get_homepage_dict()
                site = get_site_dict()
            return self.send_json(200, {"products": products, "coupons": coupons, "settings": settings, "homepage": homepage, "site": site})

        if path == "/api/admin/me":
            email = self.get_admin_email()
            if not email:
                return self.send_json(200, {"authenticated": False, "email": None})
            with DB_LOCK:
                settings = get_settings_dict()
            return self.send_json(200, {"authenticated": True, "email": email, "settings": settings})

        if path == "/api/admin/overview":
            if not self.require_admin():
                return
            with DB_LOCK:
                prows = CONN.execute("SELECT * FROM products ORDER BY sort_order ASC, rowid ASC").fetchall()
                orows = CONN.execute("SELECT * FROM orders ORDER BY id DESC").fetchall()
                coupons = get_coupons_dict(active_only=False)
                settings = get_settings_dict()
                homepage = get_homepage_dict()
                site = get_site_dict()

            orders = []
            revenue = 0
            pending_count = 0
            for r in orows:
                if r["order_status"] != "Cancelled":
                    revenue += int(r["total"])
                if r["order_status"] == "Pending":
                    pending_count += 1
                orders.append(
                    {
                        "id": r["id"],
                        "orderCode": r["order_code"],
                        "customerName": r["customer_name"],
                        "phone": r["phone"],
                        "email": r["email"],
                        "address": r["address"],
                        "city": r["city"],
                        "state": r["state"],
                        "pin": r["pin"],
                        "wrapSeal": r["wrap_seal"],
                        "giftNote": r["gift_note"],
                        "items": json.loads(r["items_json"] or "[]"),
                        "subtotal": int(r["subtotal"]),
                        "discount": int(r["discount"]),
                        "shipping": int(r["shipping"]),
                        "total": int(r["total"]),
                        "couponCode": r["coupon_code"],
                        "paymentMethod": r["payment_method"],
                        "paymentStatus": r["payment_status"],
                        "orderStatus": r["order_status"],
                        "razorpayOrderId": r["razorpay_order_id"],
                        "razorpayPaymentId": r["razorpay_payment_id"],
                        "createdAt": r["created_at"],
                    }
                )

            return self.send_json(
                200,
                {
                    "metrics": {
                        "totalOrders": len(orders),
                        "pendingOrders": pending_count,
                        "totalRevenue": revenue,
                        "activeProducts": sum(1 for p in prows if p["in_stock"]),
                        "totalProducts": len(prows),
                    },
                    "products": [row_to_product(p) for p in prows],
                    "orders": orders,
                    "coupons": list(coupons.values()),
                    "settings": settings,
                    "homepage": homepage,
                    "site": site,
                },
            )

        if path.startswith("/api/"):
            return self.send_json(404, {"error": "API endpoint not found."})

        return super().do_GET()

    def do_POST(self):
        path = urllib.parse.urlsplit(self.path).path
        body = self.read_json_body()

        if path == "/api/validate-coupon":
            if not body:
                return self.send_json(400, {"error": "Invalid JSON body."})
            code = str(body.get("code") or "").strip().upper()
            subtotal = max(0, int(body.get("subtotal") or 0))
            with DB_LOCK:
                cp = CONN.execute("SELECT * FROM coupons WHERE code = ? AND active = 1", (code,)).fetchone()
            if not cp:
                return self.send_json(404, {"valid": False, "error": "Invalid or inactive discount code."})
            min_sub = int(cp["min_subtotal"])
            if subtotal < min_sub:
                return self.send_json(400, {"valid": False, "error": f"Minimum order ₹{min_sub} required for {code}."})
            disc = round((subtotal * int(cp["value"])) / 100) if cp["type"] == "percent" else min(subtotal, int(cp["value"]))
            return self.send_json(
                200,
                {
                    "valid": True,
                    "coupon": {
                        "code": cp["code"],
                        "type": cp["type"],
                        "value": int(cp["value"]),
                        "minSubtotal": min_sub,
                        "label": cp["label"],
                    },
                    "discount": disc,
                },
            )

        if path == "/api/orders":
            if not body:
                return self.send_json(400, {"error": "Invalid order payload."})
            name = str(body.get("name") or "").strip()
            phone = str(body.get("phone") or "").strip()
            email = str(body.get("email") or "").strip()
            address = str(body.get("address") or "").strip()
            city = str(body.get("city") or "").strip()
            state = str(body.get("state") or "").strip()
            pin = str(body.get("pin") or "").strip()
            wrap_seal = str(body.get("wrapSeal") or "Maroon Wax Seal").strip()
            gift_note = str(body.get("giftNote") or "").strip()
            coupon_code = str(body.get("couponCode") or "").strip().upper()
            pay_mode = str(body.get("paymentMethod") or "online").strip().lower()
            items = body.get("items") or []

            if not name or not re.fullmatch(r"\d{10}", phone) or not address or not city or not state or not re.fullmatch(r"\d{6}", pin):
                return self.send_json(400, {"error": "Please enter valid contact details, 10-digit mobile, and 6-digit PIN."})
            if pay_mode not in ("online", "cod"):
                return self.send_json(400, {"error": "Invalid payment method."})

            with DB_LOCK:
                site = get_site_dict()
                if pay_mode == "cod" and not site.get("codEnabled", True):
                    return self.send_json(400, {"error": "Cash on Delivery is currently disabled."})
                clean_items, subtotal, discount, shipping, total, has_custom, err = compute_authoritative_order(items, coupon_code)
                if err:
                    return self.send_json(400, {"error": err})
                if has_custom and pay_mode == "cod":
                    return self.send_json(400, {"error": "Customised magazines and gift notes require online prepaid confirmation."})

                order_code = f"TA-2026-{secrets.randbelow(9000) + 1000}"
                while CONN.execute("SELECT 1 FROM orders WHERE order_code = ?", (order_code,)).fetchone():
                    order_code = f"TA-2026-{secrets.randbelow(9000) + 1000}"

                rzp_order_id = ""
                if pay_mode == "online" and RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET:
                    try:
                        rzp = create_razorpay_order_remote(total * 100, order_code)
                        rzp_order_id = rzp.get("id", "") if rzp else ""
                    except Exception as exc:
                        return self.send_json(502, {"error": f"Payment gateway error: {exc}"})

                pay_status = "Pending COD" if pay_mode == "cod" else ("Awaiting Gateway" if rzp_order_id else "Awaiting UPI Confirmation")
                now = datetime.now(timezone.utc).isoformat()
                CONN.execute(
                    """
                    INSERT INTO orders (
                        order_code, customer_name, phone, email, address, city, state, pin,
                        wrap_seal, gift_note, items_json, subtotal, discount, shipping, total,
                        coupon_code, payment_method, payment_status, order_status, razorpay_order_id, created_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', ?, ?)
                    """,
                    (
                        order_code,
                        name,
                        phone,
                        email,
                        address,
                        city,
                        state,
                        pin,
                        wrap_seal,
                        gift_note,
                        json.dumps(clean_items),
                        subtotal,
                        discount,
                        shipping,
                        total,
                        coupon_code,
                        pay_mode,
                        pay_status,
                        rzp_order_id,
                        now,
                    ),
                )
                CONN.commit()

            return self.send_json(
                201,
                {
                    "orderCode": order_code,
                    "subtotal": subtotal,
                    "discount": discount,
                    "shipping": shipping,
                    "total": total,
                    "items": clean_items,
                    "paymentMethod": pay_mode,
                    "paymentStatus": pay_status,
                    "razorpayKeyId": RAZORPAY_KEY_ID if rzp_order_id else "",
                    "razorpayOrderId": rzp_order_id,
                    "createdAt": now,
                },
            )

        if path == "/api/payments/verify":
            if not body:
                return self.send_json(400, {"error": "Invalid verification payload."})
            order_code = str(body.get("orderCode") or "").strip()
            rzp_order_id = str(body.get("razorpay_order_id") or "").strip()
            rzp_payment_id = str(body.get("razorpay_payment_id") or "").strip()
            rzp_sig = str(body.get("razorpay_signature") or "").strip()
            if not (RAZORPAY_KEY_SECRET and rzp_order_id and rzp_payment_id and rzp_sig):
                return self.send_json(400, {"error": "Missing Razorpay signature verification parameters."})
            expected = hmac.new(
                RAZORPAY_KEY_SECRET.encode("utf-8"),
                f"{rzp_order_id}|{rzp_payment_id}".encode("utf-8"),
                hashlib.sha256,
            ).hexdigest()
            if not secrets.compare_digest(expected, rzp_sig):
                return self.send_json(400, {"error": "Payment signature verification failed."})
            with DB_LOCK:
                CONN.execute(
                    "UPDATE orders SET payment_status = 'Paid', razorpay_payment_id = ? WHERE order_code = ? AND razorpay_order_id = ?",
                    (rzp_payment_id, order_code, rzp_order_id),
                )
                CONN.commit()
            return self.send_json(200, {"verified": True, "orderCode": order_code, "paymentStatus": "Paid"})

        if path == "/api/admin/login":
            if not body:
                return self.send_json(400, {"error": "Email and password required."})
            email = str(body.get("email") or "").strip().lower()
            password = str(body.get("password") or "")
            with DB_LOCK:
                user = CONN.execute("SELECT * FROM admin_users WHERE email = ?", (email,)).fetchone()
            if not user or not verify_password(password, user["password_hash"], user["salt"]):
                return self.send_json(401, {"error": "Invalid email or password."})
            token = sign_token(email)
            cookie_val = f"tohfa_admin_session={token}; Path=/; HttpOnly; SameSite=Lax; Max-Age={7 * 86400}"
            return self.send_json(200, {"authenticated": True, "email": email}, {"Set-Cookie": cookie_val})

        if path == "/api/admin/logout":
            return self.send_json(
                200,
                {"authenticated": False},
                {"Set-Cookie": "tohfa_admin_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0"},
            )

        if path == "/api/admin/password":
            email = self.require_admin()
            if not email or not body:
                return
            current_pw = str(body.get("currentPassword") or "")
            new_pw = str(body.get("newPassword") or "")
            if len(new_pw) < 6:
                return self.send_json(400, {"error": "New password must be at least 6 characters."})
            with DB_LOCK:
                user = CONN.execute("SELECT * FROM admin_users WHERE email = ?", (email,)).fetchone()
                if not user or not verify_password(current_pw, user["password_hash"], user["salt"]):
                    return self.send_json(400, {"error": "Current password is incorrect."})
                pw_hash, salt_hex = hash_password(new_pw)
                now = datetime.now(timezone.utc).isoformat()
                CONN.execute(
                    "UPDATE admin_users SET password_hash = ?, salt = ?, updated_at = ? WHERE email = ?",
                    (pw_hash, salt_hex, now, email),
                )
                CONN.commit()
            return self.send_json(200, {"updated": True})

        if path == "/api/admin/upload":
            if not self.require_admin():
                return
            if not body:
                return self.send_json(400, {"error": "Image payload missing."})
            data_url = str(body.get("dataUrl") or "")
            raw_name = str(body.get("filename") or "product.jpg")
            m = re.match(r"^data:image/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$", data_url)
            if not m:
                return self.send_json(400, {"error": "Unsupported image format. Upload PNG, JPG, or WEBP."})
            ext = "jpg" if m.group(1) == "jpeg" else m.group(1)
            raw_bytes = base64.b64decode(m.group(2))
            if len(raw_bytes) > 6 * 1024 * 1024:
                return self.send_json(400, {"error": "Image must be under 6 MB."})
            stem = re.sub(r"[^a-z0-9-]+", "-", Path(raw_name).stem.lower()).strip("-") or "upload"
            safe_name = f"{int(time.time())}-{stem[:40]}.{ext}"
            UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
            (UPLOADS_DIR / safe_name).write_bytes(raw_bytes)
            return self.send_json(201, {"url": f"./assets/uploads/{safe_name}"})

        if path == "/api/admin/products":
            if not self.require_admin():
                return
            if not body:
                return self.send_json(400, {"error": "Product details required."})
            name = str(body.get("name") or "").strip()
            category = str(body.get("category") or "candles").strip().lower()
            price = int(body.get("price") or 0)
            mrp = int(body.get("mrp") or price)
            if not name or price <= 0 or category not in ("candles", "hampers", "magazines", "crochet"):
                return self.send_json(400, {"error": "Valid product name, category, and positive price required."})
            slug = str(body.get("id") or "").strip().lower()
            if not slug:
                slug = re.sub(r"[^a-z0-9-]+", "-", name.lower()).strip("-")[:40] or f"item-{secrets.token_hex(3)}"
            img = str(body.get("img") or "./assets/originals/ladoo-candle.jpg").strip()
            highlights = body.get("highlights") or []
            if isinstance(highlights, str):
                highlights = [line.strip() for line in highlights.splitlines() if line.strip()]
            now = datetime.now(timezone.utc).isoformat()
            with DB_LOCK:
                if CONN.execute("SELECT 1 FROM products WHERE id = ?", (slug,)).fetchone():
                    slug = f"{slug}-{secrets.token_hex(2)}"
                max_order = CONN.execute("SELECT COALESCE(MAX(sort_order), 0) FROM products").fetchone()[0]
                CONN.execute(
                    """
                    INSERT INTO products (id, name, category, bestseller, in_stock, price, mrp, tag, desc, highlights_json, img, sort_order, updated_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        slug,
                        name,
                        category,
                        1 if body.get("bestseller") else 0,
                        1 if body.get("inStock", True) else 0,
                        price,
                        max(price, mrp),
                        str(body.get("tag") or "Studio Drop").strip(),
                        str(body.get("desc") or "").strip(),
                        json.dumps(highlights),
                        img,
                        int(max_order) + 1,
                        now,
                    ),
                )
                CONN.commit()
                created = row_to_product(CONN.execute("SELECT * FROM products WHERE id = ?", (slug,)).fetchone())
            return self.send_json(201, {"product": created})

        if path == "/api/admin/coupons":
            if not self.require_admin():
                return
            if not body:
                return self.send_json(400, {"error": "Coupon details required."})
            code = re.sub(r"[^A-Z0-9_-]", "", str(body.get("code") or "").upper())
            ctype = str(body.get("type") or "percent").lower()
            value = int(body.get("value") or 0)
            min_sub = max(0, int(body.get("minSubtotal") or 0))
            if not code or ctype not in ("percent", "flat") or value <= 0:
                return self.send_json(400, {"error": "Valid coupon code, type, and discount value required."})
            if ctype == "percent" and value > 80:
                return self.send_json(400, {"error": "Percentage discount cannot exceed 80%."})
            default_lbl = f"{value}% OFF ({code})" if ctype == "percent" else (f"₹{value} OFF on ₹{min_sub}+ ({code})" if min_sub else f"₹{value} OFF ({code})")
            label = str(body.get("label") or default_lbl).strip()
            with DB_LOCK:
                CONN.execute(
                    "INSERT OR REPLACE INTO coupons (code, type, value, min_subtotal, label, active) VALUES (?, ?, ?, ?, ?, ?)",
                    (code, ctype, value, min_sub, label, 1 if body.get("active", True) else 0),
                )
                CONN.commit()
            return self.send_json(201, {"coupon": {"code": code, "type": ctype, "value": value, "minSubtotal": min_sub, "label": label, "active": True}})

        return self.send_json(404, {"error": "API endpoint not found."})

    def do_PUT(self):
        self._handle_put_or_patch()

    def do_PATCH(self):
        self._handle_put_or_patch()

    def _handle_put_or_patch(self):
        path = urllib.parse.urlsplit(self.path).path
        body = self.read_json_body()
        if not self.require_admin():
            return
        if not body:
            return self.send_json(400, {"error": "JSON body required."})

        if path.startswith("/api/admin/orders/"):
            order_id = urllib.parse.unquote(path.split("/api/admin/orders/", 1)[1]).strip()
            allowed_status = {"Pending", "Packed", "Dispatched", "Delivered", "Cancelled"}
            allowed_pay = {"Pending COD", "Awaiting UPI Confirmation", "Awaiting Gateway", "Paid", "Refunded"}
            with DB_LOCK:
                row = CONN.execute("SELECT * FROM orders WHERE order_code = ? OR id = ?", (order_id, order_id)).fetchone()
                if not row:
                    return self.send_json(404, {"error": "Order not found."})
                new_status = str(body.get("orderStatus") or row["order_status"])
                new_pay = str(body.get("paymentStatus") or row["payment_status"])
                if new_status not in allowed_status or new_pay not in allowed_pay:
                    return self.send_json(400, {"error": "Invalid order or payment status."})
                CONN.execute(
                    "UPDATE orders SET order_status = ?, payment_status = ? WHERE id = ?",
                    (new_status, new_pay, row["id"]),
                )
                CONN.commit()
            return self.send_json(200, {"updated": True, "orderCode": row["order_code"], "orderStatus": new_status, "paymentStatus": new_pay})

        if path.startswith("/api/admin/products/"):
            pid = urllib.parse.unquote(path.split("/api/admin/products/", 1)[1]).strip()
            with DB_LOCK:
                row = CONN.execute("SELECT * FROM products WHERE id = ?", (pid,)).fetchone()
                if not row:
                    return self.send_json(404, {"error": "Product not found."})
                highlights = body.get("highlights")
                if highlights is None:
                    h_json = row["highlights_json"]
                elif isinstance(highlights, str):
                    h_json = json.dumps([l.strip() for l in highlights.splitlines() if l.strip()])
                else:
                    h_json = json.dumps(highlights)
                now = datetime.now(timezone.utc).isoformat()
                CONN.execute(
                    """
                    UPDATE products
                    SET name = ?, category = ?, bestseller = ?, in_stock = ?, price = ?, mrp = ?, tag = ?, desc = ?, highlights_json = ?, img = ?, updated_at = ?
                    WHERE id = ?
                    """,
                    (
                        str(body.get("name", row["name"])).strip(),
                        str(body.get("category", row["category"])).strip().lower(),
                        1 if body.get("bestseller", bool(row["bestseller"])) else 0,
                        1 if body.get("inStock", bool(row["in_stock"])) else 0,
                        int(body.get("price", row["price"])),
                        int(body.get("mrp", row["mrp"])),
                        str(body.get("tag", row["tag"])).strip(),
                        str(body.get("desc", row["desc"])).strip(),
                        h_json,
                        str(body.get("img", row["img"])).strip(),
                        now,
                        pid,
                    ),
                )
                CONN.commit()
                updated = row_to_product(CONN.execute("SELECT * FROM products WHERE id = ?", (pid,)).fetchone())
            return self.send_json(200, {"product": updated})

        if path.startswith("/api/admin/coupons/"):
            code = urllib.parse.unquote(path.split("/api/admin/coupons/", 1)[1]).strip().upper()
            with DB_LOCK:
                row = CONN.execute("SELECT * FROM coupons WHERE code = ?", (code,)).fetchone()
                if not row:
                    return self.send_json(404, {"error": "Coupon not found."})
                active = 1 if body.get("active", not bool(row["active"])) else 0
                CONN.execute("UPDATE coupons SET active = ? WHERE code = ?", (active, code))
                CONN.commit()
            return self.send_json(200, {"code": code, "active": bool(active)})

        if path == "/api/admin/settings":
            updates = {}
            if "freeShippingAbove" in body:
                updates["free_shipping_above"] = str(max(0, int(body["freeShippingAbove"])))
            if "shippingFee" in body:
                updates["shipping_fee"] = str(max(0, int(body["shippingFee"])))
            if "whatsappNumber" in body:
                updates["whatsapp_number"] = re.sub(r"\D", "", str(body["whatsappNumber"])) or "919214090729"
            if "announcementText" in body:
                updates["announcement_text"] = str(body["announcementText"]).strip()[:220]
            with DB_LOCK:
                for k, v in updates.items():
                    CONN.execute("INSERT OR REPLACE INTO store_settings (key, value) VALUES (?, ?)", (k, v))
                CONN.commit()
                settings = get_settings_dict()
            return self.send_json(200, {"settings": settings})

        if path == "/api/admin/homepage":
            with DB_LOCK:
                if body.get("reset") is True:
                    current = json.loads(json.dumps(SEED_HOMEPAGE))
                else:
                    current = get_homepage_dict()
                    for k in SEED_HOMEPAGE.keys():
                        if k in body:
                            current[k] = body[k]
                CONN.execute(
                    "INSERT OR REPLACE INTO store_settings (key, value) VALUES ('homepage_config', ?)",
                    (json.dumps(current, ensure_ascii=False),),
                )
                CONN.commit()
            return self.send_json(200, {"homepage": current})

        if path == "/api/admin/site":
            with DB_LOCK:
                if body.get("reset") is True:
                    current = json.loads(json.dumps(SEED_SITE))
                else:
                    current = get_site_dict()
                    for k in SEED_SITE.keys():
                        if k in body:
                            current[k] = body[k]
                CONN.execute(
                    "INSERT OR REPLACE INTO store_settings (key, value) VALUES ('site_config', ?)",
                    (json.dumps(current, ensure_ascii=False),),
                )
                CONN.commit()
            return self.send_json(200, {"site": current})

        return self.send_json(404, {"error": "API endpoint not found."})

    def do_DELETE(self):
        path = urllib.parse.urlsplit(self.path).path
        if not self.require_admin():
            return
        if path.startswith("/api/admin/products/"):
            pid = urllib.parse.unquote(path.split("/api/admin/products/", 1)[1]).strip()
            with DB_LOCK:
                cur = CONN.execute("DELETE FROM products WHERE id = ?", (pid,))
                CONN.commit()
                if cur.rowcount == 0:
                    return self.send_json(404, {"error": "Product not found."})
            return self.send_json(200, {"deleted": pid})
        if path.startswith("/api/admin/coupons/"):
            code = urllib.parse.unquote(path.split("/api/admin/coupons/", 1)[1]).strip().upper()
            with DB_LOCK:
                cur = CONN.execute("DELETE FROM coupons WHERE code = ?", (code,))
                CONN.commit()
                if cur.rowcount == 0:
                    return self.send_json(404, {"error": "Coupon not found."})
            return self.send_json(200, {"deleted": code})
        return self.send_json(404, {"error": "API endpoint not found."})


if __name__ == "__main__":
    init_db()
    server = ThreadingHTTPServer((HOST, PORT), TohfaHandler)
    print(f"Tohfa Adda server running on http://{HOST}:{PORT} (Local: http://localhost:{PORT}, Admin: http://localhost:{PORT}/admin.html)")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
