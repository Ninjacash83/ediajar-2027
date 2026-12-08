/**
 * Normalisasi nomor HP Indonesia ke format yang diterima Fonnte.
 * 0812... -> 62812..., 62812... tetap, hapus spasi/tanda hubung.
 */
export function normalizePhone(phone: string): string {
  if (!phone) return "";
  let p = phone.trim().replace(/[\s\-+()]/g, "");
  if (p.startsWith("62")) return p;
  if (p.startsWith("0")) return "62" + p.slice(1);
  if (p.startsWith("8")) return "62" + p;
  return p;
}

/**
 * Kirim pesan WhatsApp tunggal via API Fonnte.
 * Token diambil dari secret dan diteruskan sebagai parameter.
 */
export async function sendWhatsApp(token: string, target: string, message: string): Promise<any> {
  if (!token) throw new Error("FONNTE_TOKEN belum diset");

  const phone = normalizePhone(target);
  if (!phone) throw new Error("Nomor HP tujuan kosong");

  const body = new FormData();
  body.append("target", phone);
  body.append("message", message);
  body.append("countryCode", "62");

  const response = await fetch("https://api.fonnte.com/send", {
    method: "POST",
    headers: {
      Authorization: token,
    },
    body,
  });

  return response.json();
}