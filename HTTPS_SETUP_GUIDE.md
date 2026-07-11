# CleanCity – Secure Connection (HTTPS) Implementation Plan

This plan outlines the steps completed and remaining requirements to ensure secure encrypted communication across the application.

## 🚀 Completed Steps

### 1. Backend HTTPS Support
- Modified `backend/server.js` to support both HTTP and HTTPS via environment toggle.
- Configured Express to load certificates from the `backend/certs` folder.
- Configured a fallback to standard HTTP if certificates are missing or invalid, ensuring the project always runs.

### 2. Frontend HTTPS Support
- Updated `frontend/vite.config.js` to support HTTPS and secure proxying.
- Vite will now look for the same certificates to serve the frontend securely if `VITE_USE_HTTPS=true` is set.

### 3. API URL Management
- Updated `frontend/src/utils/api.js` to use `https://localhost:5000` by default.
- Added `VITE_API_BASE_URL` to `frontend/.env` to centralize API configuration.

### 4. Security Headers
- Enforced `helmet` configuration in the backend for common security headers.
- Properly configured `CORS` in the backend to restrict origins and allow credentials.

---

## 🛠️ How to Enable HTTPS (Local Development)

### Step 1: Generate Self-Signed Certificates
Since `openssl` was not detected in your current environment path, follow these instructions to generate certificates manually:

#### Option A: Using `mkcert` (Recommended)
1. Install mkcert: `choco install mkcert` (Windows)
2. Run `mkcert -install`
3. In the project root, navigate to `backend/certs` and run:
   ```powershell
   cd backend/certs
   mkcert localhost 127.0.0.1
   mv localhost+1-key.pem key.pem
   mv localhost+1.pem cert.pem
   ```

#### Option B: Using OpenSSL (If manually installed)
1. Run this command in `backend/certs`:
   ```powershell
   openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -sha256 -days 365 -nodes -subj "/CN=localhost"
   ```

### Step 2: Update Environment Variables
1. **Backend (`backend/.env`):**
   ```text
   USE_HTTPS=true
   CLIENT_URL=https://localhost:5173
   ```
2. **Frontend (`frontend/.env`):**
   ```text
   VITE_USE_HTTPS=true
   VITE_API_BASE_URL=https://localhost:5000/api
   ```

### Step 3: Restart Services
Stop and restart both the backend and frontend using your standard run commands.

---

## 🌍 Production Setup (Render/Railway/Vercel)

For production environments, **DO NOT** use self-signed certificates. Modern cloud platforms manage this for you.

1. **Deploy Backend:** Use Render (Web Service) or Railway. They provide an automated HTTPS URL.
2. **Deploy Frontend:** Use Vercel, Netlify, or Render (Static Site). 
3. **SSL Management:** Set `NODE_ENV=production` and `USE_HTTPS=false`. The platform's load balancer handles SSL decryption, ensuring all incoming traffic is encrypted.

## 🛡️ Best Practices for Chrome Security Warnings
- **Local Dev:** Chrome will still show a warning for self-signed certs. To bypass this, go to `chrome://flags/#allow-insecure-localhost` and enable it, or click **"Advanced"** -> **"Proceed to localhost (unsafe)"**.
- **Production:** A valid SSL certificate from a Certificate Authority (CA) will remove all warnings.
