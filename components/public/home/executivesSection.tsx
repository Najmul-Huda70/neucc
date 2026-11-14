import {
  Badge,
  Button,
  Card,
  TitleDescription,
} from "@/components/ui";
import React from "react";
import { Users, ArrowRight } from "lucide-react";

export default function ExecutivesSection() {
  return (
    <section className="w-full bg-(--bg-app)">
      <div className="max-w-4xl mx-auto px-6 sm:px-8">
        <Card
          padding="md"
          className="text-center space-y-5 bg-gradient-to-b from-(--card-bg) to-(--bg-subtle) border border-(--border-color)"
        >
          {/* Badge */}
          <div className="flex justify-center">
            <Badge
              variant="outline"
              className="gap-2 px-3 py-1 text-xs font-semibold rounded-full border-(--text-secondary)/20 bg-(--text-secondary)/10 text-(--text-secondary)"
            >
              <Users size={13} />
              <span>Leadership & Committees</span>
            </Badge>
          </div>

          {/* Title & Description using Reusable Component */}
          <TitleDescription
            title="Meet the NEUCC Committees"
            description="Dedicated advisors and student leaders driving our tech community forward."
            as="h3"
            titleClassName="text-lg sm:text-xl font-bold text-(--text-primary)"
            descClassName="text-xs sm:text-sm text-(--text-muted) max-w-lg mx-auto"
          />

          {/* Button CTA */}
          <div className="pt-1 flex justify-center">
            <Button
              href="/committees/executive"
              variant="primary"
              size="sm"
              className="gap-2 group cursor-pointer"
            >
              <span>Explore Committee</span>
              <ArrowRight
                size={15}
                className="transition-transform group-hover:translate-x-1"
              />
            </Button>
          </div>
        </Card>
      </div>
    </section>
  );
}
