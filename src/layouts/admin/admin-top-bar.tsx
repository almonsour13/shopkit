export default function AdminTopBar() {
    return (
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b bg-background/95 px-4 backdrop-blur">
            <div>
                <p className="text-sm font-semibold">Store administration</p>
                <p className="text-xs text-muted-foreground">
                    Manage your store
                </p>
            </div>
            <span className="text-sm text-muted-foreground">Ethan Fishing</span>
        </header>
    );
}
