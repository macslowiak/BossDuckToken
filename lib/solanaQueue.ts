/**
 * Solana RPC Request Queue Manager (Global)
 * Manages a global queue for all drpc RPC endpoint requests
 * All endpoints share the same queue - requests are summed up
 * 
 * Limits:
 * - Configurable requests per 10 seconds (default: 30, configurable via admin panel)
 * - Requests are processed with dynamic spacing based on configured rate limit
 * - Rate limit can be updated dynamically via updateMaxRequests() method
 */

interface QueuedRequest<T> {
  id: string;
  execute: () => Promise<T>;
  resolve: (value: T) => void;
  reject: (error: any) => void;
  timestamp: number;
}

class SolanaRequestQueue {
  private queue: QueuedRequest<any>[] = [];
  private processing: boolean = false;
  private readonly MAX_QUEUE_SIZE = 30;
  private readonly WINDOW_MS = 10000; // 10 seconds
  private maxRequestsTotal: number = 30; // Configurable: requests per 10 seconds (global)
  
  // Track request timestamps (endpoint-level, not RPC-level)
  private requestTimestamps: number[] = [];
  
  // Track last request processing time for strict timing
  private lastRequestStartTime: number = 0;

  /**
   * Get the strict interval between requests based on current max requests setting
   */
  private get STRICT_INTERVAL_MS(): number {
    return Math.ceil(this.WINDOW_MS / this.maxRequestsTotal);
  }

  /**
   * Get the current max requests per 10 seconds
   */
  get MAX_REQUESTS_TOTAL(): number {
    return this.maxRequestsTotal;
  }

  /**
   * Update the maximum requests per 10 seconds from config
   * This allows the rate limit to be configured dynamically via admin panel
   */
  updateMaxRequests(maxRequests: number): void {
    // Validate: must be between 1 and 100
    const validMaxRequests = Math.max(1, Math.min(100, Math.floor(maxRequests)));
    if (validMaxRequests !== this.maxRequestsTotal) {
      console.log(`[Queue] Updating max requests from ${this.maxRequestsTotal} to ${validMaxRequests}`);
      this.maxRequestsTotal = validMaxRequests;
    }
  }
  

  /**
   * Add request to queue (endpoint-level rate limiting)
   */
  async enqueue<T>(
    execute: () => Promise<T>
  ): Promise<T> {
    const now = Date.now();
    
    // Clean old timestamps first
    this.requestTimestamps = this.requestTimestamps.filter(
      ts => now - ts < this.WINDOW_MS
    );

    // Check if queue is full FIRST - this is the most important check
    // If queue is full, reject immediately regardless of processed requests
    if (this.queue.length >= this.MAX_QUEUE_SIZE) {
      throw new Error('Server is very busy with requests. Please try refreshing later.');
    }

    // Check if we would exceed the rate limit by adding this request
    // Total capacity = queue length + recent requests processed
    // We should never have more than maxRequestsTotal total
    const totalCapacity = this.queue.length + this.requestTimestamps.length;
    if (totalCapacity >= this.maxRequestsTotal) {
      throw new Error('Server is very busy with requests. Please try refreshing later.');
    }

    return new Promise<T>((resolve, reject) => {
      const request: QueuedRequest<T> = {
        id: `${Date.now()}-${Math.random()}`,
        execute,
        resolve,
        reject,
        timestamp: Date.now(),
      };

      this.queue.push(request);
      this.processQueue();
    });
  }

  /**
   * Process queue with strict rate limiting
   * Enforces exactly 30 requests per 10 seconds (one every ~334ms)
   * Global queue - all drpc endpoints share this limit
   */
  private async processQueue() {
    if (this.processing || this.queue.length === 0) {
      return;
    }

    this.processing = true;

    while (this.queue.length > 0) {
      const now = Date.now();

      // Clean old timestamps first
      this.requestTimestamps = this.requestTimestamps.filter(
        ts => now - ts < this.WINDOW_MS
      );

      // STRICT TIMING: Ensure exactly 30 requests per 10 seconds (one every ~334ms)
      // Always wait STRICT_INTERVAL_MS from when the previous request STARTED (not finished)
      let requestStartTime: number;
      
      if (this.lastRequestStartTime > 0) {
        // Calculate when this request should start based on when the last one started
        const nextRequestTime = this.lastRequestStartTime + this.STRICT_INTERVAL_MS;
        const currentTime = Date.now();
        const timeToWait = nextRequestTime - currentTime;
        
        if (timeToWait > 0) {
          // We're on schedule - wait until the calculated time
          await new Promise(resolve => setTimeout(resolve, timeToWait));
          requestStartTime = Date.now();
        } else {
          // We're behind schedule - this means the previous request took longer than 230ms
          // We still need to maintain at least 230ms spacing from when the last request STARTED
          // So we wait the full interval to ensure proper spacing
          await new Promise(resolve => setTimeout(resolve, this.STRICT_INTERVAL_MS));
          requestStartTime = Date.now();
        }
      } else {
        // First request - start immediately
        requestStartTime = Date.now();
      }
      
      const actualWaitTime = this.lastRequestStartTime > 0 ? requestStartTime - this.lastRequestStartTime : 0;
      const expectedWaitTime = this.lastRequestStartTime > 0 ? this.STRICT_INTERVAL_MS : 0;
      console.log(`[Queue] Timing: lastRequest=${this.lastRequestStartTime}, nextRequest=${requestStartTime}, actualWait=${actualWaitTime}ms, expected=${expectedWaitTime}ms, interval=${this.STRICT_INTERVAL_MS}ms`);
      
      // Get next request
      const request = this.queue.shift();
      if (!request) break;

      // Double-check limit AFTER calculating timing but BEFORE processing
      // This is a safety check in case the window has changed
      const windowStartTime = requestStartTime - this.WINDOW_MS;
      const requestsInWindow = this.requestTimestamps.filter(
        ts => ts > windowStartTime && ts <= requestStartTime
      ).length;

      // If processing this request would exceed the limit, reject it
      if (requestsInWindow >= this.maxRequestsTotal) {
        request.reject(new Error('Server is very busy with requests. Please try refreshing later.'));
        // Update lastRequestStartTime to maintain strict timing even when rejecting
        this.lastRequestStartTime = requestStartTime;
        continue;
      }

      // Update last request start time BEFORE processing
      // This ensures strict timing is maintained - next request will wait based on this time
      this.lastRequestStartTime = requestStartTime;

      // Process the request
      try {
        // Record timestamp at the exact calculated start time (endpoint-level tracking)
        // This ensures strict timing even if actual execution time varies
        this.requestTimestamps.push(requestStartTime);
        
        console.log(`[Queue] Processing request. Timestamps in window: ${this.requestTimestamps.length}/${this.maxRequestsTotal}, Queue length: ${this.queue.length}`);

        const result = await request.execute();
        request.resolve(result);
      } catch (error: any) {
        // Any error from RPC - reject the request
        request.reject(error);
      }
      
      // Note: We don't wait here - the strict timing is enforced at the start of the loop
      // This ensures requests are processed at exactly 38 per 10 seconds
    }

    this.processing = false;
    
    // Reset lastRequestStartTime when queue is empty (so next batch starts fresh)
    if (this.queue.length === 0) {
      this.lastRequestStartTime = 0;
    }
  }

  /**
   * Get queue status
   */
  getQueueStatus() {
    return {
      queueLength: this.queue.length,
      maxQueueSize: this.MAX_QUEUE_SIZE,
      recentRequests: this.requestTimestamps.length,
      maxRequests: this.maxRequestsTotal,
    };
  }
}

// Singleton instance
export const solanaQueue = new SolanaRequestQueue();

