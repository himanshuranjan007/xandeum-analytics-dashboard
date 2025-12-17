#!/bin/bash
# Quick test script for local proxy server testing

PORT=3001

echo "🚀 Starting Xandeum pRPC Proxy on port $PORT..."
echo "📡 Testing endpoints configured"
echo ""

# Start server in background
node server.js &
SERVER_PID=$!

# Wait for server to start
sleep 2

# Test health endpoint
echo "Testing health endpoint..."
curl -s http://localhost:$PORT/health | jq . 2>/dev/null || curl -s http://localhost:$PORT/health
echo ""
echo ""

# Test pRPC request
echo "Testing pRPC request (get-pods-with-stats)..."
curl -s -X POST http://localhost:$PORT \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"get-pods-with-stats","id":1}' | head -n 20
echo ""
echo ""

echo "✅ Server running on http://localhost:$PORT"
echo "💡 Check logs above for any errors"
echo "🛑 Press Ctrl+C to stop server"
echo ""

# Wait for user interrupt
wait $SERVER_PID

