"use client";

import { X } from 'lucide-react';
import { useAuth } from '@/lib/useAuth';
import Link from 'next/link';
import GoogleSignInButton from '@/components/GoogleSignInButton';

interface AuthModalProps {
    onClose?: () => void;
}

export default function AuthModal({ onClose }: AuthModalProps) {
    const { googleLogin } = useAuth();

    const handleGoogleSuccess = async (credential: string) => {
        try {
            await googleLogin(credential);
        } catch (error) {
            console.error('Google login failed:', error);
            alert('Google login failed. Please try again.');
        }
    };

    const handleGoogleError = () => {
        console.error('Google login failed');
        alert('Google login failed. Please try again.');
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>

            {/* Modal */}
            <div className="relative z-10 w-full max-w-md dark-card p-8 shadow-2xl">
                {onClose && (
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-gray-400 hover:text-white transition"
                    >
                        <X className="w-5 h-5" />
                    </button>
                )}

                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-white mb-2">
                        The SuperApp for Meta Advertisers
                    </h2>
                    <p className="text-gray-400">
                        Get started with Elijha – completely free
                    </p>
                </div>

                <div className="space-y-4">
                    {/* Google Login Button */}
                    <div className="w-full">
                        <GoogleSignInButton
                            onSuccess={handleGoogleSuccess}
                            onError={handleGoogleError}
                            text="continue_with"
                        />
                    </div>

                    {/* Divider */}
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-700"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-2 bg-gray-800 text-gray-400">or</span>
                        </div>
                    </div>

                    {/* Email Signup Button */}
                    <Link
                        href="/register"
                        className="block w-full px-6 py-3 border border-gray-600 text-white rounded-lg hover:bg-gray-800 transition font-semibold text-center"
                    >
                        Sign up with Email
                    </Link>
                </div>

                <p className="mt-6 text-center text-sm text-gray-400">
                    Already have an account?{' '}
                    <Link href="/login" className="text-blue-400 hover:text-blue-300 font-medium">
                        Log in
                    </Link>
                </p>
            </div>
        </div>
    );
}
