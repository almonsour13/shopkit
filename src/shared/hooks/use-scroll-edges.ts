import { useCallback, useEffect, useState } from "react";

export type ScrollOrientation = "horizontal" | "vertical";

export function useScrollEdges<T extends HTMLElement>(
    orientation: ScrollOrientation = "horizontal",
) {
    const [scrollElement, setScrollElement] = useState<T | null>(null);
    const [edgeVisibility, setEdgeVisibility] = useState({
        start: false,
        end: false,
    });

    const updateEdgeVisibility = useCallback(() => {
        if (!scrollElement) return;
        const horizontal = orientation === "horizontal";
        const position = horizontal
            ? scrollElement.scrollLeft
            : scrollElement.scrollTop;
        const viewport = horizontal
            ? scrollElement.clientWidth
            : scrollElement.clientHeight;
        const total = horizontal
            ? scrollElement.scrollWidth
            : scrollElement.scrollHeight;

        const start = position > 1;
        const end = position + viewport < total - 1;

        setEdgeVisibility((previous) =>
            previous.start === start && previous.end === end
                ? previous
                : { start, end },
        );
    }, [scrollElement, orientation]);

    useEffect(() => {
        if (!scrollElement) return;
        const frame = requestAnimationFrame(updateEdgeVisibility);

        scrollElement.addEventListener("scroll", updateEdgeVisibility, {
            passive: true,
        });

        // Observe the scroller and its children so content size changes
        // (data loading, images loading) also update the edges.
        const resizeObserver = new ResizeObserver(updateEdgeVisibility);
        const observeChildren = () => {
            resizeObserver.disconnect();
            resizeObserver.observe(scrollElement);
            Array.from(scrollElement.children).forEach((child) =>
                resizeObserver.observe(child),
            );
        };
        observeChildren();

        const mutationObserver = new MutationObserver(() => {
            observeChildren();
            updateEdgeVisibility();
        });
        mutationObserver.observe(scrollElement, { childList: true });

        return () => {
            cancelAnimationFrame(frame);
            scrollElement.removeEventListener("scroll", updateEdgeVisibility);
            resizeObserver.disconnect();
            mutationObserver.disconnect();
        };
    }, [scrollElement, updateEdgeVisibility]);

    return { ref: setScrollElement, ...edgeVisibility };
}
