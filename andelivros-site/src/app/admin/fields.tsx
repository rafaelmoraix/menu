// Campos de formulário do admin (componentes de servidor, sem estado).

export function Text({ label, name, defaultValue, required, type = "text", placeholder, hint }: { label: string; name: string; defaultValue?: string | number | null; required?: boolean; type?: string; placeholder?: string; hint?: string }) {
  return (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <div className="field"><input id={name} name={name} type={type} defaultValue={defaultValue ?? ""} required={required} placeholder={placeholder} /></div>
      {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function Area({ label, name, defaultValue, rows = 4, hint }: { label: string; name: string; defaultValue?: string | null; rows?: number; hint?: string }) {
  return (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <div className="field !items-start"><textarea id={name} name={name} rows={rows} defaultValue={defaultValue ?? ""} className="resize-y" /></div>
      {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function Select({ label, name, defaultValue, options }: { label: string; name: string; defaultValue?: string; options: string[] }) {
  return (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <div className="field">
        <select id={name} name={name} defaultValue={defaultValue}>
          {options.map((o) => <option key={o}>{o}</option>)}
        </select>
      </div>
    </div>
  );
}

export function Check({ label, name, defaultChecked }: { label: string; name: string; defaultChecked?: boolean }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-2xl border-[1.5px] border-line bg-white px-4 py-3.5 font-semibold">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-5 accent-orange" />
      {label}
    </label>
  );
}

export function CoverInput({ current }: { current?: string | null }) {
  return (
    <div>
      <label className="label" htmlFor="cover_file">Imagem de capa</label>
      {current && (
        <div className="mb-2 flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={current} alt="" className="h-16 w-24 rounded-lg object-cover" />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="remove_cover" className="accent-orange" /> remover</label>
        </div>
      )}
      <input id="cover_file" name="cover_file" type="file" accept="image/jpeg,image/png,image/webp" className="block w-full rounded-2xl border-[1.5px] border-dashed border-line bg-white p-3 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-orange-l file:px-4 file:py-2 file:font-bold file:text-orange-d" />
      <p className="mt-1.5 text-xs text-muted">JPG, PNG ou WEBP até 5 MB. Sem imagem, o site usa uma ilustração nas cores da Andelivros.</p>
    </div>
  );
}

export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <h1 className="serif text-[30px] font-semibold tracking-tight md:text-[40px]">{title}</h1>
      {children}
    </div>
  );
}

export const toInputDate = (iso?: string | null) =>
  iso ? new Intl.DateTimeFormat("en-CA", { timeZone: "America/Recife" }).format(new Date(iso)) : "";

export const toInputDateTime = (iso?: string | null) => {
  if (!iso) return "";
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Recife", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(iso));
  const g = (t: string) => parts.find((p) => p.type === t)?.value;
  return `${g("year")}-${g("month")}-${g("day")}T${g("hour")}:${g("minute")}`;
};
