import { useMemo } from 'react';
import { useAuth } from '../components/AuthContext';

/**
 * Hook to check if the current user has admin privileges
 * Checks the user.role field for 'admin'
 */
export function useAdmin() {
    const { user, loading } = useAuth();

    const isAdmin = useMemo(() => {
        if (!user) return false;

        // Check if user has admin role
        return user.role === 'admin';
    }, [user]);

    return { isAdmin, loading };
}
