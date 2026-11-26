import time
from collections import defaultdict, deque
from threading import Lock
from fastapi import HTTPException, Request, status


class SlidingWindowRateLimiter:
    """
    Lightweight, thread-safe in-memory sliding-window rate limiter.
    Protects authentication endpoints from brute-force password guessing
    and shields public API routes from automated DoS floods.
    """

    def __init__(self) -> None:
        self._buckets: dict[str, deque[float]] = defaultdict(deque)
        self._lock = Lock()

    def check(self, key: str, max_requests: int, window_seconds: int) -> None:
        now = time.monotonic()
        cutoff = now - window_seconds

        with self._lock:
            bucket = self._buckets[key]
            while bucket and bucket[0] < cutoff:
                bucket.popleft()

            if len(bucket) >= max_requests:
                retry_after = max(1, int(window_seconds - (now - bucket[0])))
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail="Too many requests. Please wait a moment and try again.",
                    headers={"Retry-After": str(retry_after)},
                )

            bucket.append(now)

            # Periodic memory hygiene so idle IPs don't grow unbounded
            if len(self._buckets) > 5000:
                stale_keys = [k for k, v in self._buckets.items() if not v or v[-1] < cutoff]
                for k in stale_keys:
                    del self._buckets[k]

    def reset(self) -> None:
        with self._lock:
            self._buckets.clear()


rate_limiter = SlidingWindowRateLimiter()


def get_client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    if request.client and request.client.host:
        return request.client.host
    return "unknown"
