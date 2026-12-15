"use client";

import {
    createContext,
    useCallback,
    useContext,
    useState,
    type ReactNode,
} from "react";

type AdminSidebarContextValue = {
    openSidebar: () => void;
    closeSidebar: () => void;
    isOpen: boolean;
};

const AdminSidebarContext = createContext<AdminSidebarContextValue | null>(
    null,
);

type AdminSidebarProviderProps = {
    children: ReactNode;
};

export function AdminSidebarProvider({ children }: AdminSidebarProviderProps) {
    const [isOpen, setIsOpen] = useState(false);

    const openSidebar = useCallback(() => setIsOpen(true), []);
    const closeSidebar = useCallback(() => setIsOpen(false), []);

    return (
        <AdminSidebarContext.Provider
            value={{ isOpen, openSidebar, closeSidebar }}
        >
            {children}
        </AdminSidebarContext.Provider>
    );
}

export function useAdminSidebar() {
    const context = useContext(AdminSidebarContext);

    if (!context) {
        throw new Error(
            "useAdminSidebar must be used within AdminSidebarProvider",
        );
    }

    return context;
}
