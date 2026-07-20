import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    async function refreshSession() {
        const response = await window.axios.get('/api/session');
        setUser(response.data.user);
        return response.data.user;
    }

    async function login(credentials) {
        const response = await window.axios.post('/api/login', credentials);
        setUser(response.data.user);
        return response.data.user;
    }

    async function register(credentials) {
        const response = await window.axios.post('/api/register', credentials);
        setUser(response.data.user);
        return response.data.user;
    }

    async function logout() {
        await window.axios.post('/api/logout');
        setUser(null);
    }

    useEffect(() => {
        refreshSession()
            .catch(() => setUser(null))
            .finally(() => setLoading(false));
    }, []);

    const value = useMemo(
        () => ({ user, loading, login, register, logout, refreshSession }),
        [user, loading],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth must be used inside AuthProvider');
    }

    return context;
}
