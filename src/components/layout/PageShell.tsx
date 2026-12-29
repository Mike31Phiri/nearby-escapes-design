"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageShellHeaderProps {
  title: string;
  description?: string;
  eyebrow?: string;
  actions?: React.ReactNode;
  breadcrumbs?: BreadcrumbItem[];
  className?: string;
}

interface PageShellContentProps {
  children: React.ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg" | "full";
}

interface PageShellProps {
  children: React.ReactNode;
  className?: string;
}

export function PageShell({ children, className }: PageShellProps) {
  return (
    <div className={cn("min-h-screen flex flex-col bg-surface-low font-sans", className)}>
      {children}
    </div>
  );
}

export function PageShellHeader({
  title,
  description,
  eyebrow,
  actions,
  breadcrumbs,
  className,
}: PageShellHeaderProps) {
  return (
    <div className={cn("mb-8 sm:mb-10", className)}>
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-[13px] text-on-surface-variant mb-5"
        >
          {breadcrumbs.map((item, i) => (
            <span key={i} className="flex items-center gap-1.5">
              {i === 0 && <ChevronLeft className="h-4 w-4 shrink-0 text-gold-ink" />}
              {item.href ? (
                <Link
                  href={item.href}
                  className="hover:text-on-surface transition-colors font-medium py-1"
                >
                  {item.label}
                </Link>
              ) : (
                <span className="text-on-surface font-semibold truncate">{item.label}</span>
              )}
              {i < breadcrumbs.length - 1 && (
                <span className="text-on-surface-variant/40" aria-hidden="true">
                  /
                </span>
              )}
            </span>
          ))}
        </nav>
      )}

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          {eyebrow && (
            <p className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-gold-ink mb-2">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
              {eyebrow}
            </p>
          )}
          <h1 className="text-[30px] sm:text-[38px] lg:text-[44px] font-medium tracking-tight text-on-surface/90 leading-[1.15]">
            {title}
          </h1>
          {description && (
            <p className="text-on-surface-variant mt-2 max-w-2xl text-[15px] sm:text-[16px] leading-relaxed">
              {description}
            </p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2 shrink-0 mt-1">{actions}</div>}
      </div>
    </div>
  );
}

export function PageShellContent({ children, className, size = "lg" }: PageShellContentProps) {
  return (
    <main className="flex-1 w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14">
      <div
        className={cn(
          size === "sm" && "max-w-3xl",
          size === "md" && "max-w-5xl",
          size === "lg" && "max-w-7xl",
          size === "full" && "max-w-none",
          "mx-auto",
          className,
        )}
      >
        {children}
      </div>
    </main>
  );
}
