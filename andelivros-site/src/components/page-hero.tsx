export function PageHero({ kicker, title, accent, text, image }: { kicker: string; title: string; accent?: string; text?: string; image?: string }) {
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      {image ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="" className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/85 to-navy/45" />
        </>
      ) : (
        <div className="azulejo absolute inset-0 opacity-[.05]" />
      )}
      <div className="wrap relative py-12 md:py-24">
        <small className="text-[13px] font-extrabold tracking-[.2em] text-teal-glow uppercase">{kicker}</small>
        <h1 className="serif mt-3 max-w-3xl text-[38px] leading-[1.05] font-semibold tracking-tight md:text-[60px]">
          {title} {accent && <em className="text-orange">{accent}</em>}
        </h1>
        {text && <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80 md:text-lg">{text}</p>}
      </div>
      <div className="relative flex h-2">
        <span className="flex-1 bg-orange" />
        <span className="flex-1 bg-teal" />
        <span className="flex-1 bg-blue" />
      </div>
    </section>
  );
}
