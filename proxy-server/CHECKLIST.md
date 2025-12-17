# ✅ Deployment Checklist

Use this checklist to deploy your Xandeum pRPC proxy server.

---

## Pre-Deployment

- [x] Proxy server code created (`server.js`)
- [x] Package.json configured
- [x] Deployment configs ready (Render, Railway, Fly.io)
- [x] Dashboard updated to use environment variable
- [x] Documentation complete

---

## Choose Your Platform

Pick ONE platform to deploy to:

### Option A: Render.com (Recommended)
- [ ] Go to [dashboard.render.com](https://dashboard.render.com)
- [ ] Create account / Login
- [ ] Click "New +" → "Web Service"
- [ ] Connect GitHub repository OR upload folder
- [ ] Configure:
  - [ ] Name: `xandeum-prpc-proxy`
  - [ ] Environment: `Node`
  - [ ] Root Directory: `proxy-server`
  - [ ] Build Command: `npm install`
  - [ ] Start Command: `npm start`
  - [ ] Plan: `Free`
- [ ] Click "Create Web Service"
- [ ] Wait for deployment (2-3 minutes)
- [ ] Copy URL: `https://xandeum-prpc-proxy.onrender.com`

### Option B: Railway
- [ ] Install Railway CLI: `npm i -g @railway/cli`
- [ ] Navigate to proxy folder: `cd proxy-server`
- [ ] Login: `railway login`
- [ ] Initialize: `railway init`
- [ ] Deploy: `railway up`
- [ ] Get domain: `railway domain`
- [ ] Copy URL: `https://xandeum-prpc-proxy.up.railway.app`

### Option C: Fly.io
- [ ] Install flyctl: `curl -L https://fly.io/install.sh | sh`
- [ ] Navigate to proxy folder: `cd proxy-server`
- [ ] Login: `fly auth login`
- [ ] Launch: `fly launch --name xandeum-prpc-proxy`
- [ ] Deploy: `fly deploy`
- [ ] Copy URL: `https://xandeum-prpc-proxy.fly.dev`

---

## Post-Deployment Testing

### Test Proxy Health
```bash
curl https://YOUR-PROXY-URL/health
```

**Expected response:**
```json
{"status":"ok","endpoints":5}
```

- [ ] Health check returns 200 OK
- [ ] Response shows 5 endpoints

### Test Proxy Functionality
```bash
curl -X POST https://YOUR-PROXY-URL \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"get-pods-with-stats","id":1}'
```

**Expected response:**
```json
{"jsonrpc":"2.0","result":[...nodes...],"id":1}
```

- [ ] Request returns 200 OK
- [ ] Response contains node data
- [ ] No CORS errors

---

## Configure Dashboard

### Local Development

1. **Create `.env.local` in dashboard root:**

```bash
# Navigate to dashboard root (not proxy-server folder!)
cd ..

# Create environment file
echo "NEXT_PUBLIC_PROXY_URL=https://YOUR-PROXY-URL" > .env.local
```

2. **Replace `YOUR-PROXY-URL` with your actual URL:**
   - Render: `https://xandeum-prpc-proxy.onrender.com`
   - Railway: `https://xandeum-prpc-proxy.up.railway.app`
   - Fly.io: `https://xandeum-prpc-proxy.fly.dev`

3. **Checklist:**
   - [ ] `.env.local` file created
   - [ ] `NEXT_PUBLIC_PROXY_URL` set correctly
   - [ ] URL starts with `https://`
   - [ ] No trailing slash in URL

### Production (Vercel)

1. **Go to Vercel Dashboard:**
   - [ ] Navigate to https://vercel.com/dashboard
   - [ ] Select your project
   - [ ] Go to Settings → Environment Variables

2. **Add Environment Variable:**
   - [ ] Key: `NEXT_PUBLIC_PROXY_URL`
   - [ ] Value: `https://YOUR-PROXY-URL`
   - [ ] Environment: `Production` (check all if needed)
   - [ ] Click "Save"

3. **Redeploy:**
   - [ ] Go to Deployments tab
   - [ ] Click "..." on latest deployment
   - [ ] Click "Redeploy"
   - [ ] Wait for deployment to complete

---

## Test Dashboard

### Local Testing

```bash
# Start development server
npm run dev
```

- [ ] Dashboard loads at http://localhost:3000
- [ ] No console errors related to proxy
- [ ] Node data loads successfully
- [ ] 3D globe shows nodes
- [ ] Stats are accurate

### Production Testing

- [ ] Visit your Vercel URL
- [ ] Dashboard loads without errors
- [ ] Check browser console (no errors)
- [ ] Nodes appear on dashboard
- [ ] Globe visualization works
- [ ] All charts render correctly

---

## Monitoring Setup (Optional)

### Set Up Uptime Monitoring

1. **UptimeRobot (Free):**
   - [ ] Go to https://uptimerobot.com
   - [ ] Create account
   - [ ] Add monitor:
     - Type: HTTP(s)
     - URL: `https://YOUR-PROXY-URL/health`
     - Interval: 5 minutes
   - [ ] Set up email alerts

2. **Better Uptime:**
   - [ ] Go to https://betterstack.com/better-uptime
   - [ ] Create monitor
   - [ ] Add webhook for Slack/Discord notifications

### Check Logs

#### Render
- [ ] Go to Render dashboard
- [ ] Select your service
- [ ] Click "Logs" tab
- [ ] Verify successful requests

#### Railway
```bash
railway logs
```
- [ ] See startup message: "🚀 Xandeum pRPC Proxy running"
- [ ] No error messages

#### Fly.io
```bash
fly logs
```
- [ ] Service running correctly
- [ ] Requests being processed

---

## Performance Verification

### Response Time Test

```bash
time curl https://YOUR-PROXY-URL/health
```

- [ ] Response time < 1 second
- [ ] Consistent response times

### Load Test (Optional)

```bash
# Simple load test (requires 'ab' tool)
ab -n 100 -c 10 https://YOUR-PROXY-URL/health
```

- [ ] All requests successful
- [ ] No timeout errors
- [ ] Average response time < 2s

---

## Documentation Updates

- [ ] Update README.md with deployed proxy URL
- [ ] Add deployment date to DEPLOYMENT_STATUS.md
- [ ] Update team/colleagues with new proxy URL
- [ ] Save proxy URL in password manager/notes

---

## Troubleshooting

### Proxy Returns 502

**Check:**
- [ ] Are pRPC endpoints accessible?
- [ ] Check proxy logs for connection errors
- [ ] Try curl directly to pRPC endpoint

**Solution:**
```bash
# Test pRPC endpoint directly
curl -X POST http://45.151.122.71:6000/rpc \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"get-pods-with-stats","id":1}'
```

### CORS Errors

**Check:**
- [ ] Proxy URL starts with `https://`
- [ ] No trailing slash in `NEXT_PUBLIC_PROXY_URL`
- [ ] Proxy server includes CORS headers

**Solution:**
- Verify `Access-Control-Allow-Origin: *` in proxy response headers
- Check browser console for specific CORS error

### Dashboard Shows Old Data

**Check:**
- [ ] `.env.local` exists and has correct URL
- [ ] Vercel environment variable is set
- [ ] Dashboard has been rebuilt after env var change

**Solution:**
```bash
# Clear Next.js cache and rebuild
rm -rf .next
npm run build
npm run dev
```

### Render Free Tier Sleeping

**Symptom:**
- First request takes 30+ seconds
- Subsequent requests fast

**Solution:**
- This is normal for Render free tier
- Consider upgrading to paid tier ($7/month)
- Or use Railway for true 24/7 uptime

---

## Success Criteria

You're done when ALL of these are true:

- [x] Proxy deployed and accessible
- [x] Health check returns OK
- [x] pRPC requests work through proxy
- [x] `.env.local` configured (local)
- [x] Vercel environment variable set (production)
- [x] Dashboard loads successfully
- [x] Node data appears on dashboard
- [x] No console errors
- [x] Response time < 2s average
- [x] Monitoring set up (optional)

---

## Maintenance

### Weekly
- [ ] Check uptime monitoring alerts
- [ ] Review proxy logs for errors
- [ ] Verify dashboard still loading correctly

### Monthly
- [ ] Check hosting bill (if on paid tier)
- [ ] Review performance metrics
- [ ] Update Node.js version if needed

### As Needed
- [ ] Update pRPC endpoint list if network changes
- [ ] Add more endpoints for redundancy
- [ ] Scale up if traffic increases

---

## Get Help

### Documentation
- [ ] Read `DEPLOY.md` for detailed instructions
- [ ] Check `QUICK_START.md` for overview
- [ ] Review `ARCHITECTURE.md` for system design

### Support
- Render: https://render.com/docs
- Railway: https://docs.railway.app
- Fly.io: https://fly.io/docs

### Community
- Xandeum Discord
- GitHub Issues on this repo

---

**Estimated Time:**
- Deployment: 5 minutes
- Configuration: 2 minutes
- Testing: 3 minutes
- **Total: ~10 minutes** ⏱️

**Good luck! 🚀**

