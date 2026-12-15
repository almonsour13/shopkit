"use client";

import BestSellers from "@/features/home/components/best-sellers";
import Categories from "@/features/home/components/categories";
import ContactCta from "@/features/home/components/contact-cta";
import FeaturedProducts from "@/features/home/components/featured-products";
import Hero from "@/features/home/components/hero";
import HowToOrder from "@/features/home/components/how-to-order";

export default function HomePage() {
    return (
        <div className="flex flex-col">
            <Hero />
            {/* <TrustStrip /> */}
            <Categories />
            <BestSellers />
            <FeaturedProducts />
            <HowToOrder />
            {/* <VisitUs /> */}
            <ContactCta />
        </div>
    );
}
