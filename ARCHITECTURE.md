# 🏗️ Xandeum Dashboard Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER'S BROWSER                          │
│                                                                 │
│  ┌───────────────────────────────────────────────────────┐    │
│  │                                                        │    │
│  │           Xandeum Dashboard (Next.js)                 │    │
│  │                                                        │    │
│  │  • 3D Globe Visualization                             │    │
│  │  • Real-time Node Monitoring                          │    │
│  │  • Interactive Charts                                 │    │
│  │  • Node Comparison Tools                              │    │
│  │                                                        │    │
│  └────────────────────┬───────────────────────────────────┘    │
│                       │                                         │
│                       │ HTTP Request                            │
│                       │ (CORS-enabled)                          │
└───────────────────────┼─────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────────┐
│                    PROXY SERVER                                 │
│              (Render/Railway/Fly.io)                            │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │                                                          │  │
│  │   Node.js HTTP Server (server.js)                       │  │
│  │                                                          │  │
│  │   • Receives browser requests                           │  │
│  │   • Handles CORS                                        │  │
│  │   • Implements failover logic                           │  │
│  │   • Caches responses (15s)                              │  │
│  │   • Health check endpoint                               │  │
│  │                                                          │  │
│  └──────────────────────┬───────────────────────────────────┘  │
│                         │                                       │
│                         │ Tries endpoints in order              │
│                         │ until one succeeds                    │
└─────────────────────────┼───────────────────────────────────────┘
                          │
        ┌─────────────────┼─────────────────┐
        │                 │                 │
        ▼                 ▼                 ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│   pRPC #1    │  │   pRPC #2    │  │   pRPC #3-5  │
│              │  │              │  │              │
│ 45.151.122.71│  │192.190.136.36│  │   (+ more)   │
│   :6000      │  │   :6000      │  │              │
│              │  │              │  │              │
│  Xandeum     │  │  Xandeum     │  │  Xandeum     │
│  pNode       │  │  pNode       │  │  pNodes      │
└──────────────┘  └──────────────┘  └──────────────┘

        Xandeum Network (Decentralized Storage)
```

---

## Data Flow

### 1. User Opens Dashboard

```
Browser → Dashboard loads from Vercel
       → Checks NEXT_PUBLIC_PROXY_URL environment variable
       → Prepares to fetch data
```

### 2. Dashboard Requests Node Data

```
Dashboard (clientPrpc.ts)
  ↓
  POST https://your-proxy.onrender.com
  Body: {"jsonrpc":"2.0","method":"get-pods-with-stats","id":1}
  ↓
Proxy Server receives request
```

### 3. Proxy Tries pRPC Endpoints

```
Proxy tries endpoint #1: 45.151.122.71:6000
  ├─ Success? → Return data to dashboard ✅
  └─ Failed? → Try endpoint #2
      ├─ Success? → Return data to dashboard ✅
      └─ Failed? → Try endpoint #3... (continues)
```

### 4. Dashboard Processes Data

```
Raw pRPC Data
  ↓
  Transform (clientPrpc.ts)
  ├─ Calculate health scores
  ├─ Parse IP addresses
  ├─ Determine node status
  └─ Format display values
  ↓
React Components
  ├─ 3D Globe
  ├─ Charts
  ├─ Tables
  └─ Statistics
  ↓
User sees live network data! 🎉
```

---

## Components Deep Dive

### Frontend (Dashboard)

```
┌─────────────────────────────────────────────┐
│          Next.js 14 App Router              │
├─────────────────────────────────────────────┤
│                                             │
│  Pages:                                     │
│  ├─ / (home)           → Dashboard          │
│  ├─ /nodes             → Node list          │
│  ├─ /nodes/[pubkey]    → Node details       │
│  └─ /compare           → Node comparison    │
│                                             │
│  Key Libraries:                             │
│  ├─ React Three Fiber  → 3D Globe          │
│  ├─ Recharts           → 2D Charts         │
│  ├─ Framer Motion      → Animations        │
│  ├─ SWR                → Data fetching     │
│  └─ Tailwind CSS       → Styling           │
│                                             │
│  Data Hooks:                                │
│  ├─ useNodes()         → Fetch all nodes   │
│  ├─ useStats()         → Network stats     │
│  └─ useWatchlist()     → User watchlist    │
│                                             │
└─────────────────────────────────────────────┘
```

### Backend (Proxy Server)

```
┌─────────────────────────────────────────────┐
│         Native Node.js HTTP Server          │
├─────────────────────────────────────────────┤
│                                             │
│  Endpoints:                                 │
│  ├─ POST /      → Proxy pRPC requests      │
│  ├─ GET /health → Health check             │
│  └─ OPTIONS *   → CORS preflight           │
│                                             │
│  Features:                                  │
│  ├─ 5 pRPC endpoints with failover         │
│  ├─ 8s timeout per endpoint                │
│  ├─ 15s response caching                   │
│  ├─ Automatic retry logic                  │
│  └─ CORS headers for browsers              │
│                                             │
│  Dependencies: ZERO! 🎉                     │
│  (Uses only Node.js built-ins)             │
│                                             │
└─────────────────────────────────────────────┘
```

---

## Deployment Architecture

### Development Environment

```
┌──────────────────────────────────────┐
│     Developer's Machine              │
│                                      │
│  Terminal 1:                         │
│    npm run dev                       │
│    → Dashboard on :3000              │
│                                      │
│  Terminal 2:                         │
│    cd proxy-server                   │
│    node server.js                    │
│    → Proxy on :3001                  │
│                                      │
│  .env.local:                         │
│    NEXT_PUBLIC_PROXY_URL=            │
│      http://localhost:3001           │
│                                      │
└──────────────────────────────────────┘
```

### Production Environment

```
┌─────────────────────────────────────────────────┐
│                   VERCEL                        │
│                                                 │
│  ┌───────────────────────────────────────┐    │
│  │   Xandeum Dashboard                   │    │
│  │   (Static + Edge Functions)           │    │
│  │                                        │    │
│  │   Environment Variables:               │    │
│  │   NEXT_PUBLIC_PROXY_URL=              │    │
│  │     https://proxy.onrender.com        │    │
│  └───────────────────────────────────────┘    │
│                                                 │
│  Global CDN Edge Network                       │
│  ├─ US East                                    │
│  ├─ US West                                    │
│  ├─ Europe                                     │
│  └─ Asia                                       │
│                                                 │
└─────────────────────────────────────────────────┘
                      │
                      │ HTTPS
                      ▼
┌─────────────────────────────────────────────────┐
│              RENDER.COM / RAILWAY               │
│                                                 │
│  ┌───────────────────────────────────────┐    │
│  │   Xandeum pRPC Proxy                  │    │
│  │   (Node.js Web Service)               │    │
│  │                                        │    │
│  │   Features:                            │    │
│  │   ├─ Auto-restart on crash            │    │
│  │   ├─ HTTPS enabled                    │    │
│  │   ├─ Health monitoring                │    │
│  │   └─ Logging enabled                  │    │
│  └───────────────────────────────────────┘    │
│                                                 │
└─────────────────────────────────────────────────┘
                      │
                      │ HTTP
                      ▼
          Xandeum pRPC Endpoints
         (Decentralized Network)
```

---

## Why This Architecture?

### Problem: Browser Can't Directly Access pRPC

```
❌ Browser → pRPC Endpoint (Direct)
   Problems:
   - CORS blocked
   - No HTTPS on pRPC ports
   - Network restrictions
   - Inconsistent availability
```

### Solution: Proxy Server

```
✅ Browser → Proxy → pRPC Endpoint
   Benefits:
   - CORS enabled
   - HTTPS provided by host
   - Automatic failover
   - Response caching
   - Error handling
```

---

## Performance Characteristics

### Request Timeline

```
User clicks "Refresh"
  │
  ├─ 0ms     → SWR checks cache (hit? instant return)
  │
  ├─ 50ms    → Browser → Proxy (HTTPS handshake)
  │
  ├─ 150ms   → Proxy → pRPC endpoint
  │
  ├─ 250ms   → pRPC processes request
  │
  ├─ 400ms   → pRPC → Proxy (data transfer)
  │
  ├─ 450ms   → Proxy → Browser (HTTPS)
  │
  └─ 500ms   → Dashboard renders data ✅

Total: ~500ms typical response time
(With cache hit: <50ms)
```

### Scalability

```
Current Setup:
  ├─ Handles: ~1000 requests/day easily
  ├─ Cost: $0 (free tiers)
  └─ Uptime: 99%+ (with free tier sleep)

If Traffic Grows:
  ├─ Add Redis caching layer
  ├─ Deploy multiple proxy instances
  ├─ Add load balancer
  └─ Consider CDN caching (CloudFlare)
```

---

## Security Considerations

### Current Security

```
✅ CORS properly configured
✅ No authentication required (public data)
✅ No sensitive data stored
✅ HTTPS in production
✅ Rate limiting via platform
✅ Input validation on proxy
```

### Future Enhancements

```
Optional improvements:
  ├─ Add API key for proxy access
  ├─ Implement rate limiting per IP
  ├─ Add request logging/monitoring
  └─ Block malicious IPs
```

---

## Monitoring & Maintenance

### Health Checks

```
Proxy Health:
  GET /health
  → {"status":"ok","endpoints":5}

Dashboard monitoring:
  - Vercel Analytics
  - Error tracking
  - Performance metrics
```

### Logs

```
Proxy Logs (Render):
  [2024-12-17T10:30:45Z] Trying: 45.151.122.71:6000
  [2024-12-17T10:30:45Z] Success from: 45.151.122.71:6000

Dashboard Logs (Vercel):
  - Build logs
  - Function logs
  - Edge logs
```

---

## Disaster Recovery

### If Proxy Goes Down

```
1. Check health endpoint
2. Review logs on hosting platform
3. Verify pRPC endpoints are reachable
4. Restart service (automatic usually)
5. Deploy to backup platform if needed
```

### If All pRPC Endpoints Fail

```
Proxy returns:
  {"error":"All pRPC endpoints unreachable"}

Dashboard shows:
  ErrorState component with retry button
```

---

## Cost Breakdown

### Free Tier (Recommended for Start)

```
Component          | Platform | Cost | Limits
-------------------|----------|------|------------------
Dashboard          | Vercel   | $0   | 100GB bandwidth
Proxy Server       | Render   | $0   | Sleeps after 15min
OR Proxy Server    | Railway  | $0   | $5 free credit
-------------------|----------|------|------------------
Total Monthly Cost:           $0
```

### Paid Tier (24/7 Uptime)

```
Component          | Platform | Cost | Benefits
-------------------|----------|------|------------------
Dashboard          | Vercel   | $20  | Pro features
Proxy Server       | Render   | $7   | Always on
OR Proxy Server    | Railway  | $5   | 24/7 uptime
-------------------|----------|------|------------------
Total Monthly Cost:      $12-25
```

---

## Technology Choices

### Why Next.js 14?
- ✅ App Router for modern React patterns
- ✅ Built-in API routes (for fallback)
- ✅ Excellent Vercel integration
- ✅ TypeScript support
- ✅ Image optimization

### Why Native Node.js HTTP?
- ✅ Zero dependencies
- ✅ Maximum reliability
- ✅ Smaller deployment size
- ✅ Faster cold starts
- ✅ Works everywhere

### Why React Three Fiber?
- ✅ Declarative 3D with React
- ✅ Great performance
- ✅ Rich ecosystem (drei)
- ✅ WebGL powered
- ✅ Mobile compatible

### Why SWR?
- ✅ Built-in caching
- ✅ Auto revalidation
- ✅ Optimistic UI
- ✅ Small bundle size
- ✅ Perfect for dashboards

---

## Future Roadmap

### Phase 1: Core Stability (Current)
- ✅ Proxy server deployed
- ✅ Dashboard configured
- ✅ Basic monitoring

### Phase 2: Enhanced Features (Next)
- ⏳ Historical data tracking
- ⏳ Advanced filtering
- ⏳ Node clustering on globe
- ⏳ Proxy status indicator

### Phase 3: Advanced Monitoring (Future)
- ⏳ Alerting system
- ⏳ Operator dashboard
- ⏳ API for third-party integrations
- ⏳ Mobile app

---

**Questions?** See `QUICK_START.md` for deployment instructions.

