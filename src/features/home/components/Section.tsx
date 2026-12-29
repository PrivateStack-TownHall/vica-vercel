import Link from "next/link";

interface SectionProps {
  title: string;
  seeAllHref?: string;
  seeAllLabel?: string;
  children: React.ReactNode;
}

export default function Section({
  title,
  seeAllHref,
  seeAllLabel = "See All",
  children,
}: SectionProps) {
  return (
    <section>
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-[#0D1B2A] md:text-xl">{title}</h2>

        {seeAllHref && (
          <Link
            href={seeAllHref}
            className="text-sm font-medium text-[#5477A6] transition-colors hover:text-[#0D1B2A] hover:underline"
          >
            {seeAllLabel}
          </Link>
        )}
      </div>

      {children}
    </section>
  );
}
