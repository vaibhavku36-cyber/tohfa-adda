# Tohfa Adda — Studio Storefront & Admin

Handcrafted artisanal gifting storefront (Scented Candles, Gift Hampers, Personalised Magazines, Crochet Bouquets) with interactive 3D WebGL showcases, creative gifting checkout, and an authenticated SQLite-backed Admin Dashboard.

## Run Locally

```powershell
python server.py
```

Open:
- **Storefront:** `http://localhost:4173/`
- **Admin Dashboard:** `http://localhost:4173/admin.html`

Default bootstrap admin credentials (change immediately inside **Admin → Settings**):
- **Email:** `admin@tohfaadda.in`
- **Password:** `Tohfa@2026`

## Enabling Live Online Payments (Razorpay)

Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in your environment before launching `server.py`. When configured, online orders automatically invoke Razorpay Checkout and verify HMAC-SHA256 signatures server-side via `/api/payments/verify`. When left unset, online orders are safely recorded in SQLite under `Awaiting UPI Confirmation` so you can track and fulfill them from `/admin.html`.

## Deploy 24×7 to Render / Railway (Free/Starter Cloud)

1. Push this folder to a GitHub repository.
2. Create a new **Web Service** on **Render** (`render.yaml` included) or **Railway** (`Procfile` included):
   - **Start Command:** `python -u server.py`
   - **Environment Variables:** `HOST=0.0.0.0`, `TOHFA_DATA_DIR=/var/data/db`, `TOHFA_UPLOADS_DIR=/var/data/uploads`, `TOHFA_ADMIN_EMAIL`, `TOHFA_ADMIN_PASSWORD`, `TOHFA_SESSION_SECRET`.
   - Attach a **Persistent Disk** at `/var/data` so orders, products, homepage visuals, and uploaded photos remain intact across restarts.
