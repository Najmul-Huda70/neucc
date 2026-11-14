import {
  Button,
  SectionHeader,
  SponsorCard,
  SponsorItem,
} from "@/components/ui";
import { ArrowRight } from "lucide-react";

interface SponsorsSectionProps {
  sponsors: SponsorItem[];
}

export default function SponsorsSection({ sponsors }: SponsorsSectionProps) {
  // Filter active sponsors
  const activeSponsors = sponsors.filter(
    (sponsor) => sponsor._count && sponsor._count.eventSponsors > 0
  );

  if (!activeSponsors || activeSponsors.length === 0) return null;

  return (
    <section className="w-full bg-(--bg-app) overflow-hidden">
      <div className="mx-auto w-full max-w-7xl px-6 sm:px-8 space-y-10">
        {/* Reusable Section Header */}
        <SectionHeader
          title="Our Sponsors and Partners"
          subtitle="Proudly supported by visionary organizations empowering our tech community"
        />

        {/* Responsive Grid for Sponsors (Logo + Company Name) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
          {activeSponsors.map((sponsor) => (
            <SponsorCard
              key={sponsor.sponsorId}
              sponsor={sponsor}
              showEventCount={false}
            />
          ))}
        </div>

        {/* CTA to Sponsor Page using Universal Button Component */}
        <div className="flex justify-center pt-2">
          <Button
            href="/sponsors#become-sponsor"
            variant="primary"
            size="md"
            className="gap-2 cursor-pointer"
          >
            <span>Become a Sponsor</span>
            <ArrowRight size={16} />
          </Button>
        </div>
      </div>
    </section>
  );
}
