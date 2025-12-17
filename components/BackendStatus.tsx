"use client";

import { useEffect, useState } from 'react';
import api from '@/lib/api';

export default function BackendStatus() {
    const [status, setStatus] = useState<'loading' | 'connected' | 'error'>('loading');

    useEffect(() => {
        const checkStatus = async () => {
            try {
                // The root endpoint returns { message: ... }
                // We need to use axios instance 'api' but the root is at /, and api base is /api/v1
                // So we might need a separate call or just check an endpoint that exists.
                // Let's check /api/v1/ (if it exists) or just assume if we can hit the root.
                // Actually, api instance has baseURL set.
                // Let's try to hit a known endpoint like /auth/me (will fail 401 but that means connected)
                // Or better, let's just try to fetch the root URL using fetch to bypass the axios instance for this specific check
                // OR, let's assume the backend has a health check.
                // The root "/" returns a message.
                // Let's use fetch to hit the backend root.

                const backendUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || 'http://localhost:8000';
                const res = await fetch(backendUrl);
                if (res.ok) {
                    setStatus('connected');
                } else {
                    setStatus('error');
                }
            } catch (error) {
                console.error("Backend status check failed:", error);
                setStatus('error');
            }
        };

        checkStatus();
    }, []);

    if (status === 'loading') return <div className="text-xs text-gray-500">Checking backend...</div>;
    if (status === 'error') return <div className="text-xs text-red-500">Backend: Disconnected</div>;
    return <div className="text-xs text-green-500">Backend: Connected</div>;
}
