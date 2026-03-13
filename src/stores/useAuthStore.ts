import { useAuth } from '@/hooks/use-auth'

// Compatibility wrapper to prevent broken imports in existing components
// that still reference useAuthStore instead of useAuth directly.
export default function useAuthStore(selector?: (state: any) => any) {
  const auth = useAuth()
  const state = {
    user: auth.profile || auth.user,
    profile: auth.profile,
    isLoading: auth.loading,
    login: auth.signIn,
    register: auth.signUp,
    logout: auth.signOut,
    isAdmin: auth.profile?.role === 'admin',
  }
  return selector ? selector(state) : state
}
