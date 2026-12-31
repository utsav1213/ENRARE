export type AdminCustomer = { id: string; businessName: string; loginId: string; mobile: string; active: boolean; lifetime: boolean; timeLeft: string };

/** Shown once, straight after it is created: the password cannot be looked up later. */
export type NewAccess = { businessName: string; loginId: string; mobile: string; password: string; link: string; access: string };

export function timeLeft(expiresAt: string | null): string {
  if (!expiresAt) return "Lifetime";
  const minutes = Math.ceil((Date.parse(expiresAt) - Date.now()) / 60_000);
  if (minutes <= 0) return "Ended";
  const say = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"} left`;
  if (minutes < 60) return say(minutes, "minute");
  if (minutes < 48 * 60) return say(Math.round(minutes / 60), "hour");
  return say(Math.round(minutes / 1440), "day");
}

/** For messages, which may be read much later than they are sent. */
export function accessUntil(expiresAt: string | null): string {
  if (!expiresAt) return "Lifetime";
  const when = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", dateStyle: "long", timeStyle: "short", hour12: true }).format(new Date(expiresAt));
  return `Until ${when} (India time)`;
}

/** 98765 43210 for Indian numbers. Other numbers include their country code. */
export const showMobile = (mobile: string) => (mobile.length === 10 ? `${mobile.slice(0, 5)} ${mobile.slice(5)}` : `+${mobile}`);

export function whatsAppMessage(a: NewAccess) {
  return [
    `Hello ${a.businessName}! Your private ENRARE jewellery catalogue is ready.`,
    "",
    `Link: ${a.link}`,
    `Login ID: ${a.loginId}`,
    `Mobile number: ${a.mobile}`,
    `Password: ${a.password}`,
    `Access: ${a.access}`,
    "",
    "Open the link and enter your password. You can log in with your login ID or your mobile number. Then choose your designs and submit your selection. Please keep this message private.",
  ].join("\n");
}

export const whatsAppLink = (a: NewAccess) => `https://wa.me/${a.mobile.length === 10 ? "91" : ""}${a.mobile}?text=${encodeURIComponent(whatsAppMessage(a))}`;
