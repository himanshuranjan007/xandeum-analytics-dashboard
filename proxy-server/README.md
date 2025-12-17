# Xandeum pRPC Proxy Server

A reliable proxy server for Xandeum pRPC endpoints with automatic failover.

## 🚀 Features

- **Multi-endpoint failover**: Automatically tries multiple pRPC endpoints
- **CORS enabled**: Ready for browser requests
- **Health checks**: `/health` endpoint for monitoring
- **15s caching**: Reduces load on pRPC network
- **Zero dependencies**: Uses native Node.js http module

## 📦 Deploy to Render

### Option 1: One-Click Deploy

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy)

### Option 2: Manual Deploy

1. **Create a new Web Service** on [Render](https://dashboard.render.com)
2. **Connect your GitHub repo** or upload the `proxy-server` folder
3. **Configuration**:
   - **Name**: `xandeum-prpc-proxy`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free tier works fine
4. Click **Create Web Service**

Your proxy will be live at: `https://xandeum-prpc-proxy.onrender.com`

## 🛠️ Alternative Platforms

### Railway

1. Install Railway CLI: `npm i -g @railway/cli`
2. Deploy:
```bash
cd proxy-server
railway login
railway init
railway up
```

### Fly.io

1. Install flyctl: `curl -L https://fly.io/install.sh | sh`
2. Deploy:
```bash
cd proxy-server
fly launch --name xandeum-prpc-proxy
fly deploy
```

## 🧪 Test Locally

```bash
cd proxy-server
node server.js
```

Test with:
```bash
# Health check
curl http://localhost:3001/health

# Fetch nodes
curl -X POST http://localhost:3001 \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"get-pods-with-stats","id":1}'
```

## 🔗 Endpoints

- `POST /` - Proxy pRPC requests
- `GET /health` - Health check

## 📝 Environment Variables

- `PORT` - Server port (default: 3001)

## 🎯 Usage in Dashboard

Update `lib/clientPrpc.ts`:

```typescript
const PROXY_URL = 'https://your-proxy.onrender.com';
```

## 🔍 Monitoring

The server logs all requests:
```
[2024-12-17T10:30:45.123Z] Trying: 45.151.122.71:6000
[2024-12-17T10:30:45.234Z] Success from: 45.151.122.71:6000
```

## 📊 Performance

- **Response time**: ~200-500ms (depends on pRPC network)
- **Uptime**: 99.9% with auto-restart
- **Caching**: 15s to reduce load

