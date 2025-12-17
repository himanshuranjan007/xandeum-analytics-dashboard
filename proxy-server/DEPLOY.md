# 🚀 Deployment Guide

## Quick Deploy Options

### 🟢 Option 1: Render.com (Recommended - Free Tier)

1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click **New +** → **Web Service**
3. **Connect Repository** or **Deploy from Git URL**:
   - If using this repo: Select `xandeum-dashboard`
   - Root Directory: `proxy-server`
4. **Configuration**:
   ```
   Name: xandeum-prpc-proxy
   Environment: Node
   Build Command: npm install
   Start Command: npm start
   Plan: Free
   ```
5. Click **Create Web Service**
6. Wait 2-3 minutes for deployment
7. **Your URL**: `https://xandeum-prpc-proxy.onrender.com`

**✅ Test it**:
```bash
curl https://xandeum-prpc-proxy.onrender.com/health
```

---

### 🟣 Option 2: Railway (Also Free)

1. Install Railway CLI:
```bash
npm install -g @railway/cli
```

2. Deploy:
```bash
cd proxy-server
railway login
railway init
railway up
```

3. Get your URL:
```bash
railway domain
```

---

### 🔵 Option 3: Fly.io

1. Install flyctl:
```bash
curl -L https://fly.io/install.sh | sh
```

2. Deploy:
```bash
cd proxy-server
fly auth login
fly launch --name xandeum-prpc-proxy --region sjc
fly deploy
```

3. Your URL: `https://xandeum-prpc-proxy.fly.dev`

---

## 🔄 After Deployment

### Update Dashboard Environment Variable

1. In your main dashboard directory, create/update `.env.local`:

```bash
# In xandeum-dashboard root
echo "NEXT_PUBLIC_PROXY_URL=https://your-proxy.onrender.com" > .env.local
```

2. Or set in Vercel (if dashboard is deployed):
   - Go to your Vercel project
   - Settings → Environment Variables
   - Add: `NEXT_PUBLIC_PROXY_URL` = `https://your-proxy.onrender.com`

---

## 🧪 Test Your Deployed Proxy

### Health Check
```bash
curl https://your-proxy.onrender.com/health
```

Expected response:
```json
{"status":"ok","endpoints":5}
```

### Fetch Nodes
```bash
curl -X POST https://your-proxy.onrender.com \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"get-pods-with-stats","id":1}'
```

---

## 📊 Monitor Your Proxy

### Render
- View logs: Dashboard → Your Service → Logs
- Metrics: Dashboard → Your Service → Metrics

### Railway
```bash
railway logs
```

### Fly.io
```bash
fly logs
```

---

## 🔧 Troubleshooting

### Proxy returns 502
- Check logs for endpoint connectivity
- pRPC endpoints might be temporarily down
- Try accessing `/health` to verify proxy is running

### CORS errors
- Verify `Access-Control-Allow-Origin: *` is set
- Check browser console for specific error

### Slow response
- Normal: 200-500ms (depends on pRPC network)
- Check if endpoints are responding in logs

---

## 💰 Cost

All three platforms offer free tiers sufficient for this proxy:

- **Render**: Free tier (sleeps after 15min inactivity, wakes in ~30s)
- **Railway**: $5 free credit/month (plenty for 24/7 uptime)
- **Fly.io**: Free tier (3 VMs, sufficient for this)

**Recommendation**: Use Railway for true 24/7 uptime, or Render if you're okay with cold starts.

