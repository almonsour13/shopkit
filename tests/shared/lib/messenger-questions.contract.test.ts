import { describe, expect, it } from "vitest";
import {
    buildBackInStockQuestion,
    buildProductQuestion,
    buildSearchQuestion,
} from "@/shared/lib/messenger";

describe("messages copied for Messenger", () => {
    it("asks about a product and includes its link", () => {
        expect(
            buildProductQuestion("Carbon rod · Medium", "https://shop.example/products/carbon-rod"),
        ).toBe(
            "Hi! I have a question about Carbon rod · Medium.\nhttps://shop.example/products/carbon-rod",
        );
    });

    it("asks when a sold-out product will be back", () => {
        const message = buildBackInStockQuestion("Reel", "https://shop.example/products/reel");

        expect(message).toContain("when Reel will be back in stock");
        expect(message).toContain("https://shop.example/products/reel");
    });

    it("repeats the search term so the shop knows what was wanted", () => {
        expect(buildSearchQuestion("fluorocarbon 0.25")).toBe(
            'Hi! Do you have "fluorocarbon 0.25"? I couldn\'t find it on your website.',
        );
    });
});
