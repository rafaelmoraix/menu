export function SectionTitle({
  kicker,
  title,
  accent,
  light = false,
}: {
  kicker: string;
  title: string;
  accent?: string;
  light?: boolean;
}) {
  return (
    <div className="mb-7 text-center md:mb-12">
      <small className={`mb-3 block text-[13px] font-extrabold tracking-[.2em] uppercase ${light ? "text-[#ffc27d]" : "text-orange-d"}`}>{kicker}</small>
      <h2 className="serif text-[34px] leading-none font-semibold tracking-tight md:text-[46px]">
        {title}
        {accent && <em className={`italic ${light ? "text-[#ffc27d]" : "text-orange"}`}> {accent}</em>}
      </h2>
    </div>
  );
}
