import Link from "next/link";

export default function NotFound() {
    return (
        <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 py-16 text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">
                404
            </p>
            <h1 className="text-3xl font-bold tracking-tight">
                Page not found
            </h1>
            <p className="max-w-md text-muted-foreground">
                The page you&apos;re looking for may have moved or no longer
                exists.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
                <Link
                    href="/products"
                    className="rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90"
                >
                    Browse products
                </Link>
                <Link
                    href="/"
                    className="rounded-md border px-4 py-2 hover:bg-muted"
                >
                    Go home
                </Link>
            </div>
        </main>
    );
}
