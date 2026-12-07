'use client';

import { useState } from 'react';
import LoginScreen from '@/components/admin/LoginScreen';
import Dashboard from '@/components/admin/Dashboard';
import { requestData } from '@/lib/api-client';

export default function AdminController() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [secretKey, setSecretKey] = useState('');

    const handleLogin = async (key: string): Promise<boolean> => {
        try {
            await requestData('/api/auth', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ key }),
            });

            setSecretKey(key);
            setIsAuthenticated(true);
            return true;
        } catch {
            console.error("Auth error");
            return false;
        }
    };

    const handleLogout = () => {
        setSecretKey('');
        setIsAuthenticated(false);
    };

    if (!isAuthenticated) {
        return <LoginScreen onLogin={handleLogin} />;
    }

    return <Dashboard secretKey={secretKey} onLogout={handleLogout} />;
}
