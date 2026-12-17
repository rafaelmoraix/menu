import { site } from "@/lib/site";

export function Logo({
  light = false,
  size = "md",
  tagline = true,
}: {
  light?: boolean;
  size?: "sm" | "md" | "lg";
  tagline?: boolean;
}) {
  const word = { sm: "text-[26px]", md: "text-[34px]", lg: "text-[40px]" }[size];
  const bar = { sm: "w-3.5 h-3 border-[3px]", md: "w-5 h-[18px] border-4", lg: "w-[22px] h-5 border-4" }[size];
  return (
    <span className="inline-flex flex-col items-start leading-none" role="img" aria-label={`${site.name} — ${site.fullName}`}>
      <span className="flex items-end gap-1.5" aria-hidden>
        <span className={`${bar} rounded-bl-[3px] border-t-0 border-r-0 border-orange`} />
        <span className={`font-display tracking-[.02em] ${word} ${light ? "text-white" : "text-ink"}`}>
          ANDEL<span className="inline-block -skew-x-12 text-orange">I</span>VROS
        </span>
        <span className={`${bar} rounded-br-[3px] border-t-0 border-l-0 border-orange`} />
      </span>
      {tagline && (
        <span aria-hidden className={`mt-1.5 hidden text-[7.2px] font-semibold tracking-[.06em] whitespace-nowrap uppercase md:block ${light ? "text-white/55" : "text-muted"}`}>
          {site.fullName}
        </span>
      )}
    </span>
  );
}
