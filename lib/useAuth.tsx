import { useState, useEffect, createContext, useContext } from 'react';
import api, { setAuthToken } from '@/lib/api';
import { useRouter } from 'next/navigation';

interface User {
    id: string;
    email: string;
    full_name: string;
    is_active: boolean;
    meta_connected: boolean;
}

interface AuthContextType {
    user: User | null;
    login: (email: string, password: string) => Promise<void>;
    googleLogin: (token: string) => Promise<void>;
    register: (email: string, password: string, fullName: string) => Promise<void>;
    logout: () => void;
    isLoading: boolean;
    isMetaConnected: boolean;
    connectMeta: (code: string, redirectUri: string) => Promise<void>;
    disconnectMeta: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    const fetchUser = async () => {
        try {
            const response = await api.get('/auth/me');
            setUser(response.data);
        } catch (error) {
            console.error('Failed to fetch user', error);
            setAuthToken('');
            setUser(null);
        }
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            setAuthToken(token);
            fetchUser().finally(() => setIsLoading(false));
        } else {
            setIsLoading(false);
        }
    }, []);

    const login = async (email: string, password: string) => {
        try {
            const formData = new FormData();
            formData.append('username', email);
            formData.append('password', password);

            const response = await api.post('/auth/token', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            const { access_token } = response.data;
            setAuthToken(access_token);
            await fetchUser();
            router.push('/dashboard');
        } catch (error) {
            console.error('Login error:', error);
            throw error; // Re-throw so calling code can handle it
        }
    };

    const googleLogin = async (token: string) => {
        try {
            const response = await api.post('/auth/google', { token });
            const { access_token } = response.data;
            setAuthToken(access_token);
            await fetchUser();
            router.push('/dashboard');
        } catch (error: any) {
            console.error('Google login error:', error);

            // Detailed error logging
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.error('Error data:', error.response.data);
                console.error('Error status:', error.response.status);
                console.error('Error headers:', error.response.headers);
            } else if (error.request) {
                // The request was made but no response was received
                console.error('No response received:', error.request);
                console.error('This is likely a Network Error, CORS issue, or the backend server is down.');
            } else {
                // Something happened in setting up the request that triggered an Error
                console.error('Error message:', error.message);
            }
            console.error('Error config:', error.config);

            throw error; // Re-throw so calling code can handle it
        }
    };

    const register = async (email: string, password: string, fullName: string) => {
        await api.post('/auth/register', { email, password, full_name: fullName });
        await login(email, password);
    };

    const logout = () => {
        setAuthToken('');
        setUser(null);
        router.push('/login');
    };

    const connectMeta = async (code: string, redirectUri: string) => {
        await api.post('/meta/connect', { code, redirect_uri: redirectUri });
        await fetchUser();
    };

    const disconnectMeta = async () => {
        await api.post('/meta/disconnect');
        await fetchUser();
    };

    const isMetaConnected = user?.meta_connected || false;

    return (
        <AuthContext.Provider value={{ user, login, googleLogin, register, logout, isLoading, isMetaConnected, connectMeta, disconnectMeta }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
