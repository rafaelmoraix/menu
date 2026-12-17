// Regras do Acesso à Informação: validação de CPF/CNPJ e cálculo do prazo.
// Sem dependências do servidor: usado no navegador e no servidor.

export const onlyDigits = (s: string) => s.replace(/\D/g, "");

/** CPF: 11 dígitos, recusa sequências repetidas, confere os dois dígitos verificadores. */
export function validCPF(input: string) {
  const c = onlyDigits(input);
  if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
  const dv = (len: number) => {
    let sum = 0;
    for (let i = 0; i < len; i++) sum += Number(c[i]) * (len + 1 - i);
    const r = (sum * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return dv(9) === Number(c[9]) && dv(10) === Number(c[10]);
}

/** CNPJ numérico ou alfanumérico (IN RFB nº 2.229/2024): 12 caracteres [0-9A-Z] + 2 dígitos verificadores. */
export function validCNPJ(input: string) {
  const c = input.toUpperCase().replace(/[^0-9A-Z]/g, "");
  if (!/^[0-9A-Z]{12}\d{2}$/.test(c) || /^(.)\1{13}$/.test(c)) return false;
  const val = (ch: string) => ch.charCodeAt(0) - 48;
  const dv = (len: number) => {
    const weights = len === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    let sum = 0;
    for (let i = 0; i < len; i++) sum += val(c[i]) * weights[i];
    const r = sum % 11;
    return r < 2 ? 0 : 11 - r;
  };
  return dv(12) === Number(c[12]) && dv(13) === Number(c[13]);
}

export const maskCPF = (cpf: string) => {
  const c = onlyDigits(cpf);
  return c.length === 11 ? `***.${c.slice(3, 6)}.${c.slice(6, 9)}-**` : "***";
};

export const formatCNPJ = (cnpj: string) => {
  const c = cnpj.toUpperCase().replace(/[^0-9A-Z]/g, "");
  return c.length === 14 ? `${c.slice(0, 2)}.${c.slice(2, 5)}.${c.slice(5, 8)}/${c.slice(8, 12)}-${c.slice(12)}` : cnpj;
};

// ───────────── Prazo ─────────────
// 20 dias corridos: exclui o dia do recebimento e inclui o do vencimento.
// Pedido recebido em dia sem expediente conta a partir do primeiro dia útil seguinte.
// O vencimento não é estendido se cair em fim de semana ou feriado.

const PRAZO_DIAS = 20;

function easter(y: number) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return Date.UTC(y, month - 1, day);
}

const DAY = 86_400_000;
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

/** Feriados nacionais, de Pernambuco e do Recife (e dias de Carnaval, sem expediente). */
export function holidays(y: number) {
  const e = easter(y);
  const fixed = ["01-01", "03-06", "04-21", "05-01", "06-24", "07-16", "09-07", "10-12", "11-02", "11-15", "11-20", "12-08", "12-25"].map((md) => `${y}-${md}`);
  const moving = [e - 48 * DAY, e - 47 * DAY, e - 2 * DAY, e + 60 * DAY].map(iso); // Carnaval (seg/ter), Sexta-feira Santa, Corpus Christi
  return new Set([...fixed, ...moving]);
}

const isBusinessDay = (t: number) => {
  const d = new Date(t);
  const wd = d.getUTCDay();
  return wd !== 0 && wd !== 6 && !holidays(d.getUTCFullYear()).has(iso(t));
};

/** Data de hoje no fuso do Recife, como AAAA-MM-DD. */
export function todayRecife(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Recife", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** Data-limite (AAAA-MM-DD) para um pedido recebido na data informada (AAAA-MM-DD). */
export function deadlineFor(received: string) {
  let t = Date.UTC(Number(received.slice(0, 4)), Number(received.slice(5, 7)) - 1, Number(received.slice(8, 10)));
  if (!isBusinessDay(t)) {
    do t += DAY; while (!isBusinessDay(t));
  }
  return iso(t + PRAZO_DIAS * DAY);
}

export const brDate = (isoDate: string) => isoDate.split("-").reverse().join("/");
