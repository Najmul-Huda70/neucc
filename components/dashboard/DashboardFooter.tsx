import { ExternalLink } from "lucide-react";
import Link from "next/link";

export default function DashboardFooter() {
  return (
    <footer className="mt-auto border-t border-(--border-color) py-4 text-xs text-(--text-muted)">
      <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
        {/* Left Side: Copyright */}
        <p className="font-medium text-center md:text-left">
          © {new Date().getFullYear()} NEU Computer Club. All rights reserved.
        </p>

        {/* Middle: Navigation Links */}
        <div className="flex items-center gap-6 font-semibold text-(--text-secondary)">
          <Link href="/dashboard" className="hover:underline transition-colors">
            Overview
          </Link>
          <Link href="/dashboard/events" className="hover:underline transition-colors">
            Events
          </Link>
          <Link
            href="/"
            className="group flex items-center gap-1 hover:underline transition-colors"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>Public Site</span>
            <ExternalLink size={12} className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* Right Side: Developed & Maintained Credit */}
        <div className="flex items-center gap-1.5 font-medium text-center md:text-right">
          <span>Developed by</span>
          <a
            href="https://github.com/Najmul-Huda70"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1 font-semibold text-(--primary-color) hover:underline transition-colors"
          >
            <span>Najmul</span>
            <ExternalLink size={12} className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
          <span className="mx-1 text-(--text-muted)">•</span>
          <span>Maintained by NEUCC</span>
        </div>
      </div>
    </footer>
  );
}