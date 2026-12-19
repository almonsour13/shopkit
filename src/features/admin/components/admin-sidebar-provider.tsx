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
    collapseSidebar: () => void;
    expandSidebar: () => void;
    isCollapsed: boolean;
};

const AdminSidebarContext = createContext<AdminSidebarContextValue | null>(
    null,
);

type AdminSidebarProviderProps = {
    children: ReactNode;
};

export function AdminSidebarProvider({ children }: AdminSidebarProviderProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(false);

    const openSidebar = useCallback(() => setIsOpen(true), []);
    const closeSidebar = useCallback(() => setIsOpen(false), []);
    const collapseSidebar = useCallback(() => setIsCollapsed(true), []);
    const expandSidebar = useCallback(() => setIsCollapsed(false), []);

    return (
        <AdminSidebarContext.Provider
            value={{
                isOpen,
                openSidebar,
                closeSidebar,
                isCollapsed,
                collapseSidebar,
                expandSidebar,
            }}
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
