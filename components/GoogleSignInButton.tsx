'use client';

import { useEffect } from 'react';

interface GoogleSignInButtonProps {
    onSuccess: (credential: string) => void;
    onError?: () => void;
    text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
}

declare global {
    interface Window {
        google: any;
    }
}

export default function GoogleSignInButton({
    onSuccess,
    onError,
    text = 'signin_with'
}: GoogleSignInButtonProps) {
    useEffect(() => {
        // Load Google Identity Services script
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        document.body.appendChild(script);

        script.onload = () => {
            if (window.google) {
                window.google.accounts.id.initialize({
                    client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '208334012929-qcq71f1vucpq6f95v5ujab3aq4a6a7l8.apps.googleusercontent.com',
                    callback: (response: any) => {
                        if (response.credential) {
                            onSuccess(response.credential);
                        } else {
                            onError?.();
                        }
                    }
                });

                window.google.accounts.id.renderButton(
                    document.getElementById('google-signin-button'),
                    {
                        theme: 'outline',
                        size: 'large',
                        text: text,
                        width: '100%'
                    }
                );
            }
        };

        return () => {
            document.body.removeChild(script);
        };
    }, [onSuccess, onError, text]);

    return <div id="google-signin-button" style={{ width: '100%' }}></div>;
}
