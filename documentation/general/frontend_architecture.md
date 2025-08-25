# Frontend Architecture Guide

## User Data Access Best Practices

### ✅ STANDARD PATTERN: Always Use `user` from `useAuth()`

```typescript
// ✅ CORRECT PATTERN - Use this everywhere
export function MyComponent() {
  const { user, userQuery } = useAuth()
  
  // Use 'user' for immediate data (has session fallback)
  const userName = user?.name
  const userEmail = user?.email
  const subscription = user?.subscription
  
  // Use 'userQuery' only for loading states
  if (userQuery.isLoading) return <Spinner />
  
  return <div>{userName}</div>
}

// ❌ INCORRECT PATTERN - Never do this
export function MyComponent() {
  const { userQuery } = useAuth()
  
  // Don't access userQuery.data directly - causes timing issues
  const userName = userQuery.data?.name // ❌ Will be undefined initially
}
```

### useAuth Hook Implementation

```typescript
import { useCallback } from "react"
import { isSubscribed } from "@package/utils"
import { signIn, signOut, useSession } from "next-auth/react"
import { api } from "@/lib/trpc/react"

export function useAuth({ initialUser }: UserInitializerProps = {}) {
  const { data: session, status } = useSession()
  const isAuthenticated = status === "authenticated"

  // ✅ OPTIMIZED: Smart query configuration
  const userQuery = api.user.getMe.useQuery(undefined, {
    enabled: !!session && isAuthenticated,
    initialData: initialUser,
    retry: 1,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  })

  // ✅ CRITICAL: Smart user data merging for immediate availability
  const user = userQuery.data || (session?.user ? {
    ...session.user,
    subscription: undefined, // Will be loaded by query
  } : undefined)

  return {
    isAuthenticated,
    isSubscribed: isSubscribed(userQuery.data?.subscription),
    userQuery,
    user, // ✅ ALWAYS available immediately (session fallback)
    handleAuth,
    signIn,
    signOut,
  }
}
```

### Data Flow Architecture

```
Authentication → Session Created → UI Renders → Query Enhances
     ↓              ↓                ↓            ↓
✅ Sign In   →  ✅ Basic Data   →  ✅ Immediate UI → ✅ Full Data
   (JWT)         (name, email)     (renders fast)   (subscription, etc.)
```

### Component Patterns

#### ✅ Form Components
```typescript
export function useChangeName() {
  const { user, userQuery } = useAuth() // ✅ Get both
  
  const form = useForm<Name>({
    defaultValues: {
      name: user?.name || "", // ✅ Use user (immediate)
    },
  })

  useEffect(() => {
    if (user?.name) {
      form.setValue("name", user.name) // ✅ Use user
    }
  }, [form, user?.name]) // ✅ Watch user

  const onSubmit = useCallback(async (values) => {
    if (user?.id) { // ✅ Use user
      await mutation.mutateAsync(values)
    }
  }, [user?.id]) // ✅ Watch user.id
}
```

#### ✅ Display Components
```typescript
export function UserMenu() {
  const { user, userQuery } = useAuth()
  
  return (
    <DropdownMenuLabel>
      <Typography>
        {userQuery.isLoading ? "Loading..." : user?.name}
      </Typography>
      <Typography>
        {userQuery.isLoading ? "Loading..." : user?.email}
      </Typography>
    </DropdownMenuLabel>
  )
}
```

### Loading State Patterns

```typescript
// ✅ Show loading only when needed
{userQuery.isLoading ? "Loading..." : user?.data}

// ✅ Show placeholder while loading
<Input placeholder={user?.name || "Name"} />

// ✅ Conditional rendering
{user && <UserProfile user={user} />}
```

### Key Benefits

- **✅ Immediate Data**: No blank states after login/refresh
- **✅ No Manual Fixes**: Pattern works automatically
- **✅ Performance**: Reduced queries, better caching
- **✅ Consistency**: Same pattern across entire app
- **✅ Type Safety**: Full TypeScript support
- **✅ Scalability**: Easy to extend for future features

### Migration Checklist

- [ ] Replace `userQuery.data` with `user`
- [ ] Add `userQuery` for loading states only
- [ ] Update form default values to use `user`
- [ ] Update useEffect dependencies to watch `user`
- [ ] Add loading placeholders where needed
