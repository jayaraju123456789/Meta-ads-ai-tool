"use client";
import { AuthProvider } from "@/lib/useAuth";

export default function AuthProviderWrapper({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <AuthProvider>{children}</AuthProvider>
    );
}
