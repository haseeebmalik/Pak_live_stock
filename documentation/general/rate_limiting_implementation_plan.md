# Rate Limiting Implementation Plan

## Overview

This document outlines a comprehensive, scalable rate limiting strategy for the pak_live_stock project with minimal code changes. The plan covers both tRPC procedures and public API routes while maintaining the existing architecture patterns.

## Architecture Analysis

### Current API Structure
- **tRPC API**: Centralized in `packages/api/src/trpc.ts` with procedures in `packages/api/src/routers/`
- **Public APIs**: 
  - Dashboard: `apps/dashboard/src/app/api/`
  - Marketing: `apps/marketing/src/app/api/`
- **Frontend**: tRPC client in `apps/dashboard/src/lib/trpc/react.tsx`

### Key Integration Points
1. `packages/api/src/trpc.ts` - tRPC middleware setup
2. `apps/dashboard/src/app/api/trpc/[trpc]/route.ts` - tRPC handler
3. Public API route handlers in both apps
4. Frontend error handling in React provider

## Recommended Libraries

### Primary Choice: @upstash/ratelimit
**Rationale**: 
- Built for serverless/edge environments (perfect for Next.js)
- Redis-based for distributed rate limiting
- Minimal setup with multiple algorithms
- Trusted by major companies
- TypeScript native

### Fallback Choice: express-rate-limit + memory store
**Rationale**:
- If Redis is not preferred
- In-memory solution for single-instance deployments
- Well-established library

## Implementation Strategy

### Phase 1: Core Infrastructure Setup

#### 1.1 Package Installation
```bash
# Primary approach (Redis-based)
npm install @upstash/ratelimit @upstash/redis

# Or fallback approach (Memory-based)
npm install express-rate-limit
```

#### 1.2 Environment Configuration
Add to `.env`:
```
# Redis-based approach
UPSTASH_REDIS_REST_URL=your_redis_url
UPSTASH_REDIS_REST_TOKEN=your_redis_token

# Rate limiting configuration
RATE_LIMIT_REQUESTS_PER_MINUTE=60
RATE_LIMIT_REQUESTS_PER_HOUR=1000
```

#### 1.3 Rate Limiter Utility Creation
**Location**: `packages/utils/src/functions/rateLimiter.ts`

**Features**:
- Configurable rate limits per user type
- Different limits for different procedure types
- IP-based and user-based limiting
- Support for multiple time windows

### Phase 2: tRPC Integration

#### 2.1 tRPC Middleware Implementation
**File**: `packages/api/src/trpc.ts`

**Changes**:
- Add rate limiting middleware before existing auth middleware
- Implement different limits for public, protected, and admin procedures
- Use user ID for authenticated requests, IP for anonymous

**Rate Limiting Tiers**:
- **Public procedures**: 100 requests/minute per IP
- **Protected procedures**: 500 requests/minute per user
- **Admin procedures**: 1000 requests/minute per admin

#### 2.2 Integration Points
- Insert rate limit checks in `publicProcedure`, `protectedProcedure`, and `adminProcedure`
- Preserve existing functionality while adding rate limiting layer
- Maintain type safety throughout

### Phase 3: Public API Protection

#### 3.1 Next.js API Routes Middleware
**Files to modify**:
- `apps/dashboard/src/app/api/*/route.ts`
- `apps/marketing/src/app/api/*/route.ts`

**Implementation**:
- Create reusable middleware wrapper
- Apply to all public API routes
- Different limits based on route sensitivity

#### 3.2 Route-Specific Limits
- **Auth routes**: 10 requests/minute per IP (registration, login, password reset)
- **Webhook routes**: 1000 requests/minute (for payment providers)
- **Search routes**: 50 requests/minute per IP
- **General API**: 100 requests/minute per IP

### Phase 4: Frontend Integration

#### 4.1 React Provider Enhancement
**File**: `apps/dashboard/src/lib/trpc/react.tsx`

**Changes**:
- Enhance error handling for 429 (Too Many Requests) responses
- Implement exponential backoff retry logic
- User-friendly rate limit notifications

#### 4.2 Error Handling Strategy
- Display informative messages when rate limited
- Implement request queuing with delays
- Graceful degradation of functionality

### Phase 5: Monitoring and Configuration

#### 5.1 Rate Limit Headers
Add standard rate limiting headers:
- `X-RateLimit-Limit`
- `X-RateLimit-Remaining`
- `X-RateLimit-Reset`

#### 5.2 Logging and Metrics
- Log rate limit violations
- Track rate limiting effectiveness
- Monitor for abuse patterns

## File Structure Changes

### New Files
```
packages/utils/src/functions/
├── rateLimiter.ts           # Core rate limiting utility
└── rateLimitMiddleware.ts   # Middleware factories

packages/utils/src/constants/
└── rateLimits.ts           # Rate limit configurations
```

### Modified Files
```
packages/api/src/
└── trpc.ts                 # Add rate limiting middleware

apps/dashboard/src/app/api/
├── trpc/[trpc]/route.ts    # Enhanced error handling
├── auth/*/route.ts         # Add rate limiting
└── */route.ts              # Add rate limiting to other routes

apps/marketing/src/app/api/
└── */route.ts              # Add rate limiting

apps/dashboard/src/lib/trpc/
└── react.tsx               # Enhanced error handling
```

## Configuration Strategy

### Tiered Rate Limiting
1. **Global IP-based limits**: Prevent DDoS and abuse
2. **User-based limits**: Fair usage among authenticated users
3. **Route-specific limits**: Protect sensitive endpoints
4. **Burst protection**: Allow short bursts but prevent sustained abuse

### Configurable Limits
All limits should be environment-configurable for easy adjustment between development, staging, and production environments.

## Error Handling Strategy

### Backend Responses
- HTTP 429 status code
- Standardized error message format
- Rate limit reset time information
- Consistent with existing error patterns

### Frontend Handling
- Automatic retry with exponential backoff
- User notification system
- Request queuing for non-critical operations
- Graceful fallbacks where possible

## Testing Strategy

### Unit Tests
- Rate limiter utility functions
- Middleware behavior
- Error handling logic

### Integration Tests
- End-to-end rate limiting scenarios
- Multiple user simulation
- Edge cases (rapid requests, concurrent users)

### Load Testing
- Verify rate limiting under high load
- Performance impact assessment
- Memory usage monitoring

## Deployment Considerations

### Environment Variables
All rate limits should be configurable via environment variables to allow for easy adjustment without code changes.

### Redis Setup (if using @upstash/ratelimit)
- Upstash Redis for serverless environments
- Local Redis for development
- Backup strategy for rate limit data

### Monitoring
- Rate limit hit rates
- Performance impact metrics
- False positive identification

## Migration Strategy

### Phase 1: Development and Testing
- Implement on development environment
- Thorough testing with realistic load
- Fine-tune rate limits based on usage patterns

### Phase 2: Staging Deployment
- Deploy to staging with production-like configuration
- Monitor for any issues
- Performance testing

### Phase 3: Production Rollout
- Gradual rollout with monitoring
- Ability to quickly disable if issues arise
- Post-deployment monitoring and adjustment

## Maintenance and Updates

### Regular Review
- Monthly review of rate limit effectiveness
- Adjustment based on usage patterns
- User feedback incorporation

### Documentation Updates
- Keep API documentation current with rate limits
- User-facing documentation about limits
- Internal documentation for configuration

## Security Considerations

### IP Spoofing Protection
- Use trusted proxy headers appropriately
- Validate IP addresses
- Additional authentication for sensitive operations

### Bypass Mechanisms
- Admin override capabilities
- Emergency access procedures
- Rate limit exemptions for critical integrations

## Success Metrics

### Performance Metrics
- API response times
- Error rates
- System resource usage

### Security Metrics
- Blocked abuse attempts
- Reduced automated attacks
- Improved service stability

### User Experience Metrics
- False positive rate
- User complaint reduction
- Service availability improvement

---

## Implementation Checklist

- [ ] Choose rate limiting library (@upstash/ratelimit recommended)
- [ ] Set up Redis infrastructure (if using Redis-based solution)
- [ ] Create rate limiter utility functions
- [ ] Implement tRPC middleware
- [ ] Add rate limiting to public API routes
- [ ] Enhance frontend error handling
- [ ] Add comprehensive logging
- [ ] Implement monitoring and alerts
- [ ] Create configuration management
- [ ] Write tests for all components
- [ ] Update documentation
- [ ] Deploy and monitor

## Approval Required

⚠️ **Before proceeding with implementation, please review this plan and provide approval for each phase or suggest modifications.**

This plan ensures minimal changes while providing comprehensive rate limiting across your entire API surface. The modular approach allows for gradual implementation and easy maintenance.
