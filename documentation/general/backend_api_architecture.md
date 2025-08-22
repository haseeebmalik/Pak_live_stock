# NextJet Backend API Architecture

## Overview

The NextJet backend API follows a layered, type-safe architecture designed to provide clean separation of concerns, maintainability, and scalability. This document outlines the key components and best practices used in our backend API implementation.

## Architecture Layers and Package Structure

### Package Organization

```
packages/
├── api/                    # API Router and tRPC Configuration
│   ├── src/
│   │   ├── routers/        # Domain-specific routers
│   │   │   ├── user/
│   │   │   │   ├── repository/   # Database operations
│   │   │   │   ├── service/      # Business logic
│   │   │   │   └── user.router.ts
│   │   │   ├── admin/
│   │   │   └── payments/
│   │   └── trpc.ts         # tRPC configuration
│   
├── validations/            # Centralized Validation Schemas
│   ├── src/
│   │   ├── schemas/        # Domain-specific validation schemas
│   │   │   ├── user/
│   │   │   ├── admin/
│   │   │   └── payments/
│   │   ├── types/          # Shared validation types
│   │   └── index.ts        # Central export point
│   
└── db/                     # Database Configuration
    ├── prisma/             # Prisma schema and migrations
    └── index.ts            # Database client export
```

### 1. Router Layer
- **Location**: `packages/api/src/routers/`
- **Responsibility**: Define API endpoints and route handlers
- **Key Characteristics**:
  - Uses tRPC for end-to-end type-safe APIs
  - Implements procedure-level authorization
  - Handles input validation
  - Coordinates service layer calls
  - Example:
  ```typescript
  export const userRouter = createTRPCRouter({
    updateUserOnboarding: protectedProcedure
      .input(onboardingSchema)
      .mutation(({ input, ctx }) => {
        return userService.updateUserOnboarding({
          input,
          session: ctx.session.user,
        })
      })
  })
  ```

### 2. Validation Layer
- **Location**: `packages/validations/src/schemas/`
- **Responsibility**: Input validation and type safety
- **Key Characteristics**:
  - Centralized Zod schema management
  - Modular schema organization
  - Domain-specific validation rules
  - TypeScript type generation

#### Validation Structure Example
```typescript
// packages/validations/src/schemas/user/user.schema.ts
import { z } from 'zod'

export const userUpdateSchema = z.object({
  name: z.string().min(2).max(50).optional(),
  email: z.string().email().optional(),
})

export const userOnboardingSchema = z.object({
  name: z.string().min(2).max(50),
  role: z.enum(['USER', 'ADMIN']).optional(),
})

// packages/validations/src/index.ts
export { userUpdateSchema, userOnboardingSchema } from './schemas/user/user.schema'
```

### 3. Repository Layer
- **Location**: `packages/api/src/routers/[domain]/repository/`
- **Responsibility**: Database interactions
- **Key Characteristics**:
  - Uses `@package/db` for database access
  - Abstracts database query logic
  - Provides data access methods
  - Example:
  ```typescript
  class UserRepository {
    public async getUserById(userId: string) {
      return db.user.findUnique({
        where: { id: userId },
        include: { subscription: true },
      })
    }
  }
  ```

### 4. Service Layer
- **Location**: `packages/api/src/routers/[domain]/service/`
- **Responsibility**: Business logic implementation
- **Key Characteristics**:
  - Contains complex business logic
  - Coordinates between repositories
  - Handles data transformations
  - Implements business rules
  - Example:
  ```typescript
  class UserService {
    public async updateUserOnboarding(args: UpdateUserOnboardingArgs) {
      // Validation logic
      if (!args.session) {
        throw new TRPCError({
          message: "You need to be logged in to onboard.",
          code: "UNAUTHORIZED",
        })
      }

      // Business logic
      await userRepository.updateUserOnboardingById({
        userId: args.session.id,
        onboardingData: args.input,
      })
    }
  }
  ```

## Validation and Type Safety Workflow

1. **Define Zod Schema**
   - Create domain-specific validation schemas
   - Use Zod for runtime type checking
   - Generate TypeScript types automatically

2. **Central Export**
   - Export schemas from `packages/validations/src/index.ts`
   - Provide easy, centralized import for all validation schemas

3. **Usage in tRPC Procedures**
   ```typescript
   import { userUpdateSchema } from '@package/validations'

   export const userRouter = createTRPCRouter({
     update: protectedProcedure
       .input(userUpdateSchema)
       .mutation(async ({ input }) => {
         // input is now type-safe and validated
       })
   })
   ```

## Best Practices for Validation

- Keep schemas small and focused
- Use Zod's built-in validation methods
- Create separate schemas for different operations
- Generate TypeScript types from schemas
- Use optional and default methods for flexible validation

## Conclusion

This architecture provides a robust, scalable, and type-safe approach to building backend APIs. By following these principles and structures, developers can create consistent, maintainable, and performant API implementations with strong validation and type safety.