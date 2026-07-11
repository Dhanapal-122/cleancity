import { createContext, useContext, useState, useEffect } from 'react';
import { login as loginApi, signup as signupApi, setAuthToken, getAuthToken } from '../utils/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = getAuthToken();
        const storedUser = localStorage.getItem('cleancity_user');
        if (token && storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        const { token, user } = await loginApi(email, password);
        setAuthToken(token);
        localStorage.setItem('cleancity_user', JSON.stringify(user));
        setUser(user);
    };

    const signup = async (name, email, password) => {
        const { token, user } = await signupApi(name, email, password);
        setAuthToken(token);
        localStorage.setItem('cleancity_user', JSON.stringify(user));
        setUser(user);
    };

    const logout = () => {
        setAuthToken(null);
        localStorage.removeItem('cleancity_user');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, signup, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
