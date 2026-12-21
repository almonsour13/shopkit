import VisitUsDetails from "@/features/home/components/visit-us-details";
import VisitUsHours from "@/features/home/components/visit-us-hours";
import { ContentContainer } from "@/shared/components/content-container";
import { Section } from "@/shared/components/section";
import { SectionHeading } from "@/shared/components/section-heading";
import { Card } from "@/shared/components/ui/card";
import { STORE_INFO } from "@/config/store-info";
import { cn } from "@/shared/lib/utils";

export default function VisitUs() {
    const { mapEmbedUrl } = STORE_INFO;

    return (
        <Section id="visit-us" aria-labelledby="visit-us-title">
            <ContentContainer className="flex flex-col gap-8">
                <SectionHeading
                    title={<span id="visit-us-title">Visit us</span>}
                    description="Drop by to see our products in person."
                />
                <Card
                    className={cn(
                        "grid gap-0 overflow-hidden p-0",
                        mapEmbedUrl && "lg:grid-cols-2",
                    )}
                >
                    <div className="flex flex-col gap-8 p-6 md:p-8">
                        <VisitUsDetails />
                        <VisitUsHours />
                    </div>
                    {mapEmbedUrl && (
                        <div className="min-h-80 border-t lg:border-l lg:border-t-0">
                            <iframe
                                title={`Map showing ${STORE_INFO.name}`}
                                src={mapEmbedUrl}
                                className="h-full min-h-80 w-full border-0"
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                            />
                        </div>
                    )}
                </Card>
            </ContentContainer>
        </Section>
    );
}
