"use client";

import { AuthProvider } from "@/features/auth";
import { ThemeProvider } from "@/shared/components/theme-provider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";

const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

type ProvidersProps = {
    children: React.ReactNode;
};

export function Providers({ children }: ProvidersProps) {
    return (
        <ThemeProvider
            attribute="class"
            defaultTheme="light"
            // enableSystem
            disableTransitionOnChange
        >
            <QueryClientProvider client={queryClient}>
                <Toaster
                    richColors
                    position="top-center"
                    closeButton
                    swipeDirections={["top", "left", "right"]}
                    duration={3000}
                />
                <AuthProvider>{children}</AuthProvider>
            </QueryClientProvider>
        </ThemeProvider>
    );
}
