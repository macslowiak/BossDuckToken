# Rate Limiting System

## Overview

The application uses a **server-side request queue** to manage all Solana RPC calls. This ensures that rate limits are respected even when multiple users make requests simultaneously, as all requests go through the server's IP address.

## Rate Limits

The system enforces a configurable rate limit:

1. **Overall Limit**: Configurable requests within a time window (adjustable via admin panel)
2. **Queue Size**: Configurable maximum queued requests

The rate limit is configurable via the admin panel and stored in the database. This allows administrators to adjust the limit based on their RPC provider's restrictions (e.g., drpc.org, QuickNode, public RPC endpoints) without code changes.

## Architecture

### Server-Side Queue System

All balance requests go through the server-side queue (`lib/solanaQueue.ts`):

1. **Config Loading**: On each request, the system reads the current rate limit configuration from the database
2. **Request Enqueuing**: When a client requests balances, the request is added to an in-memory queue
3. **Rate Limit Checking**: Before queuing, the system checks:
   - If the queue is full
   - If overall limit is reached (configurable)
4. **Immediate Rejection**: If limits are hit, the request is immediately rejected with a 503 status and user-friendly error message
5. **Queue Processing**: Requests are processed sequentially with a minimum delay between requests based on configured rate limit
6. **Sequential RPC Calls**: Once dequeued, `getBalance` is called first, then `getParsedTokenAccountsByOwner` is called after a configured delay

### API Endpoints

- **`/api/solana/balances`**: Combined endpoint that fetches both SOL and token balances in a single request
  - Uses the queue system with configurable rate limiting
  - Reads rate limit configuration from database on each request
  - Makes sequential RPC calls on the server with a configured delay between calls
  - Returns both balances in one response
  - Returns 503 on any RPC error or rate limit exceeded

### Client-Side Handling

- **Request Timeout**: Client-side requests have a configurable timeout using `AbortController`
- **Error Display**: When the server returns 503 or timeout occurs, users see: "Server is very busy with requests. Please try refreshing later."
- **Error State**: Errors are displayed on the `/my-duck` page with clear messaging

## Queue Behavior

### Request Flow

```
Client Request → Server Queue → Rate Limit Check → Enqueue or Reject
                                                      ↓
                                              Process Queue
                                                      ↓
                                              Execute RPC Calls
                                                      ↓
                                              Return Response
```

### Rate Limit Enforcement

1. **Before Queuing**: 
   - Load current rate limit configuration from database
   - Check if queue is full
   - Check if overall limit is reached (configurable)
   - If any check fails → **Immediate rejection (503)**

2. **During Processing**:
   - Minimum delay between requests based on configured rate limit
   - Strict timing ensures requests are evenly spaced
   - If limit reached during processing → Reject request immediately

3. **Timestamp Tracking**:
   - Maintains sliding window of request timestamps
   - Automatically cleans old timestamps outside the time window
   - Tracks overall request count within the configured time window

## Error Handling

### Server-Side Errors

- **Queue Full**: Returns 503 with message "Server is very busy with requests. Please try refreshing later."
- **Rate Limit Exceeded**: Returns 503 with same message
- **RPC Errors**: Returns 503 with same message (any RPC error triggers 503 to prevent hanging requests)

### Client-Side Errors

- **Timeout**: Shows same error message as 503 rejection
- **Network Errors**: Shows error message, balances default to 0
- **API Errors**: Displays error on `/my-duck` page with balances shown as 0

## Testing

Rate limiting can be tested by:
- Making multiple rapid requests to `/api/solana/balances`
- Observing 503 responses when the queue is full or rate limit is exceeded
- Monitoring queue behavior under load

## Configuration

Rate limits are configured via the admin panel and stored in the database:

1. **Admin Panel**: Navigate to the admin panel (requires admin wallet)
2. **Rate Limit Requests**: Set the rate limit value within the allowed range
3. **Dynamic Updates**: Changes take effect immediately on the next request

The configuration is stored in the `config_properties` table with the key `rateLimitRequests`.

The queue system reads this configuration on each request, allowing real-time adjustments without server restarts.

## Recommendations

### For Production

1. **Use Paid RPC Provider**: Services like drpc.org, QuickNode, Helius, or Alchemy provide higher rate limits
2. **Monitor Queue**: Add logging/metrics to track queue depth and rejection rates
3. **Adjust Limits**: Configure rate limits via admin panel based on your RPC provider's limits (no code changes needed)
4. **Caching**: Consider caching balance data to reduce RPC calls
5. **Multiple Endpoints**: Rotate between multiple RPC endpoints for higher throughput

### Current Optimizations

- **Combined Endpoint**: Single request fetches both SOL and token balances
- **Sequential RPC Calls**: `getBalance` and `getParsedTokenAccountsByOwner` run sequentially with a configured delay to respect RPC limits
- **Immediate Rejection**: Prevents requests from timing out when limits are already hit
- **Client Timeout**: Configurable timeout prevents hanging requests
- **User-Friendly Errors**: Clear error messages guide users to retry later
- **Configurable Rate Limits**: Adjust rate limits via admin panel without code changes

## Performance

- **Queue Processing**: Dynamic delay based on configured rate limit
- **Sequential RPC Calls**: Configurable delay between `getBalance` and `getParsedTokenAccountsByOwner` to respect RPC provider limits
- **Memory Efficient**: In-memory queue with automatic timestamp cleanup
- **No Database Overhead**: Queue is purely in-memory (resets on server restart)
- **Config Loading**: Rate limit config is read from database on each request (minimal overhead)
