export function AuthHeading({ title, accent, text }: { title: string; accent?: string; text: string }) {
  return (
    <div className="mb-6 md:mb-8">
      <h2 className="serif text-[30px] font-semibold tracking-tight md:text-[44px]">
        {title} {accent && <em className="text-orange">{accent}</em>}
      </h2>
      <p className="mt-1.5 text-[15px] text-muted md:text-base">{text}</p>
    </div>
  );
}
