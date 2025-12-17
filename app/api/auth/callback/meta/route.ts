import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');
    const error = searchParams.get('error');
    const errorDescription = searchParams.get('error_description');

    // Handle OAuth errors
    if (error) {
        console.error('Facebook OAuth error:', error, errorDescription);
        return NextResponse.redirect(
            new URL(`/dashboard?error=${encodeURIComponent(errorDescription || 'Facebook connection failed')}`, request.url)
        );
    }

    // Validate code parameter
    if (!code) {
        return NextResponse.redirect(
            new URL('/dashboard?error=No authorization code received', request.url)
        );
    }

    try {
        // Get the access token from cookies or localStorage
        // Note: In a real implementation, you'd need to pass the user's auth token
        // For now, we'll redirect to a client-side handler
        const redirectUrl = new URL('/dashboard', request.url);
        redirectUrl.searchParams.set('meta_code', code);
        redirectUrl.searchParams.set('meta_redirect_uri', 'http://localhost:3000/api/auth/callback/meta');

        return NextResponse.redirect(redirectUrl);
    } catch (err) {
        console.error('Error processing OAuth callback:', err);
        return NextResponse.redirect(
            new URL('/dashboard?error=Failed to process Facebook connection', request.url)
        );
    }
}
