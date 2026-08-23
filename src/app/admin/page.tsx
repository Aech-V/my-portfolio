'use client';

import { useState } from 'react';
import LoginScreen from '@/components/admin/LoginScreen';
import Dashboard from '@/components/admin/Dashboard';

export default function AdminController() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [secretKey, setSecretKey] = useState('');

    const handleLogin = async (key: string): Promise<boolean> => {
        try {
            const res = await fetch('/api/auth', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ key }),
            });

            if (res.ok) {
                setSecretKey(key);
                setIsAuthenticated(true);
                return true;
            }

            return false;
        } catch (error) {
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