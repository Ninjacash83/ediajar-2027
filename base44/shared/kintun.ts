/**
 * Normalisasi nomor HP Indonesia: 0812... -> 62812..., hapus spasi/tanda hubung.
 */
export function normalizePhone(phone: string): string {
  if (!phone) return "";
  let p = String(phone).trim().replace(/[\s\-+()]/g, "");
  if (p.startsWith("62")) return p;
  if (p.startsWith("0")) return "62" + p.slice(1);
  if (p.startsWith("8")) return "62" + p;
  return p;
}

/**
 * Kirim pesan WhatsApp tunggal via WhatsApp Gateway KINTUN.
 * Endpoint: POST https://kintun.my.id/send-message
 */
export async function sendKintunMessage(params: {
  apiKey: string;
  sender: string;
  number: string;
  message: string;
  footer?: string;
}): Promise<any> {
  const { apiKey, sender, number, message, footer } = params;
  if (!apiKey) throw new Error("API Key KINTUN belum diatur");
  if (!sender) throw new Error("Device Number KINTUN belum diatur");

  const target = normalizePhone(number);
  if (!target) throw new Error("Nomor tujuan kosong");

  const payload: Record<string, any> = {
    api_key: apiKey,
    sender: normalizePhone(sender),
    number: target,
    message,
    full: 1,
  };
  if (footer) payload.footer = footer;

  const response = await fetch("https://kintun.my.id/send-message", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(20000),
  });

  const text = await response.text();
  let json: any;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }

  return { ok: response.ok, status: response.status, response: json };
}