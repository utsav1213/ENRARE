import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db, sessionSecret, setting } from "./db";
import { hashPassword, verifyPassword } from "./password";

const live = process.env.NODE_ENV === "production";
// The __Host- prefix makes browsers refuse this cookie unless it is secure.
const COOKIE = live ? "__Host-enrare-customer" : "enrare-customer";
const ADMIN_COOKIE = live ? "__Host-enrare-admin" : "enrare-admin";
const SESSION_DAYS = 7;
const ADMIN_HOURS = 12;

export type Customer = { id: string; businessName: string; loginId: string; mobile: string; expiresAt: string | null };
export type Access = { expires_at: string | null; revoked_at: string | null };

/** Only this hash is stored, so a copy of the database cannot be used to log in. */
const hashToken = (token: string) => createHmac("sha256", sessionSecret).update(token).digest("hex");

export const hasAccess = (c: Access) => !c.revoked_at && (!c.expires_at || new Date(c.expires_at) > new Date());

export async function allowAttempt(key: string, max: number, minutes: number) {
  const { data, error } = await db.rpc("allow_attempt", { p_key: key, p_max: max, p_minutes: minutes });
  if (error) throw new Error(`Could not check the attempt limit: ${error.message}`);
  return data === true;
}

/** Private links are stored as a hash too, so they cannot be copied from the database. */
export const hashLink = (code: string) => hashToken(`link:${code}`);

async function visitorIp() {
  return ((await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown").slice(0, 64);
}

async function saveSession(row: { token_hash: string; role: "admin" | "customer"; customer_id: string | null; expires_at: string }) {
  await db.from("sessions").delete().lt("expires_at", new Date().toISOString());
  const { error } = await db.from("sessions").insert(row);
  if (error) throw new Error(`Could not start the session: ${error.message}`);
}

async function endSession(cookie: string, hash: (token: string) => string, sameSite: "lax" | "strict") {
  const jar = await cookies();
  const token = jar.get(cookie)?.value;
  if (token) {
    const { error } = await db.from("sessions").delete().eq("token_hash", hash(token));
    if (error) throw new Error(`Could not end the session: ${error.message}`);
  }
  jar.set(cookie, "", { httpOnly: true, secure: live, sameSite, path: "/", maxAge: 0 });
}

/** Only failed tries should count, so a correct login or a new password starts again from zero. */
async function forgetAttempts(key: string) {
  const { error } = await db.from("login_attempts").delete().eq("key", key);
  if (error) console.error(`Could not clear login attempts: ${error.message}`);
}

/**
 * Many phones can share one internet address through their mobile network. A
 * correct login takes back its own try, without erasing wrong tries by others.
 */
async function takeBackAttempt(key: string) {
  const { data } = await db.from("login_attempts").select("id").eq("key", key).order("id", { ascending: false }).limit(1).maybeSingle<{ id: number }>();
  if (data) await db.from("login_attempts").delete().eq("id", data.id);
}

/** For a customer who was locked out and then got a new password. */
export async function unlockLogin(mobile: string) {
  const { error } = await db.from("login_attempts").delete().or(`key.eq.login:${mobile},key.like.login:${mobile}:*`);
  if (error) console.error(`Could not unlock the login: ${error.message}`);
}

/** Customers type their number in many ways: +91 98765 43210, 098765 43210... */
export function cleanMobile(input: string) {
  const digits = input.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

/** Login IDs are stored as capitals and numbers: "enr 482-913" becomes ENR482913. */
export const cleanLoginId = (input: string) => input.replace(/[\s-]/g, "").toUpperCase();
/** An ID needs a letter, so it can never be mistaken for a mobile number. */
export const isLoginId = (id: string) => /^[A-Z0-9]{4,20}$/.test(id) && /[A-Z]/.test(id);

let unknownCustomerHash: Promise<string> | undefined;

/** Takes a login ID or a mobile number. Returns an error message, or null once the customer is logged in. */
export async function loginCustomer(loginInput: string, password: string): Promise<string | null> {
  const wrong = "The login ID, mobile number or password is not correct.";
  const loginId = cleanLoginId(loginInput);
  const byId = isLoginId(loginId);
  const typed = byId ? loginId : cleanMobile(loginInput);
  if ((!byId && !/^\d{10,15}$/.test(typed)) || !password || password.length > 200) return wrong;

  const ip = await visitorIp();
  const tooMany = "Too many attempts. Please wait 15 minutes and try again.";
  if (!(await allowAttempt(`login-ip:${ip}`, 40, 15))) return tooMany;

  const { data: customer, error } = await db
    .from("customers")
    .select("id, mobile, password_hash, expires_at, revoked_at")
    .eq(byId ? "login_id" : "mobile", typed)
    .maybeSingle<Access & { id: string; mobile: string; password_hash: string }>();
  if (error) throw new Error(`Could not look up the customer: ${error.message}`);

  // Counted per customer, so trying both the ID and the number gives no extra guesses.
  const who = customer?.mobile ?? typed;
  const allowed = (await allowAttempt(`login:${who}:${ip}`, 6, 15)) && (await allowAttempt(`login:${who}`, 20, 15));
  if (!allowed) return tooMany;

  // Unknown logins do the same work, so response time does not reveal who is a customer.
  unknownCustomerHash ??= hashPassword(randomBytes(16).toString("hex"));
  const correct = await verifyPassword(password, customer?.password_hash ?? (await unknownCustomerHash));
  if (!customer || !correct) return wrong;
  await Promise.all([forgetAttempts(`login:${who}:${ip}`), takeBackAttempt(`login:${who}`), takeBackAttempt(`login-ip:${ip}`)]);
  if (!hasAccess(customer)) return "Your access has ended. Please contact us for a new link.";

  const token = randomBytes(32).toString("base64url");
  let expires = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  if (customer.expires_at && new Date(customer.expires_at) < expires) expires = new Date(customer.expires_at);

  await saveSession({ token_hash: hashToken(token), role: "customer", customer_id: customer.id, expires_at: expires.toISOString() });
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: live, sameSite: "lax", path: "/", expires });
  return null;
}

/** Checked against the database every time, so blocking a customer works at once. */
export const getCustomer = cache(async (): Promise<Customer | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const { data, error } = await db
    .from("sessions")
    .select("customers (id, business_name, login_id, mobile, expires_at, revoked_at)")
    .eq("token_hash", hashToken(token))
    .eq("role", "customer")
    .gt("expires_at", new Date().toISOString())
    .maybeSingle<{ customers: (Access & { id: string; business_name: string; login_id: string; mobile: string }) | null }>();
  if (error) throw new Error(`Could not check the session: ${error.message}`);
  const customer = data?.customers;
  if (!customer || !hasAccess(customer)) return null;
  return { id: customer.id, businessName: customer.business_name, loginId: customer.login_id, mobile: customer.mobile, expiresAt: customer.expires_at };
});

export async function requireCustomer(): Promise<Customer> {
  return (await getCustomer()) ?? redirect("/login");
}

export const logoutCustomer = () => endSession(COOKIE, hashToken, "lax");

// Admin -----------------------------------------------------------------------

/** Includes the password, so changing it in the settings logs every admin out. */
const hashAdminToken = (token: string) => hashToken(`admin:${token}:${setting("ADMIN_PASSWORD")}`);

const same = (a: string, b: string) => timingSafeEqual(Buffer.from(hashToken(a)), Buffer.from(hashToken(b)));

/** Returns an error message, or null once the admin is logged in. */
export async function loginAdmin(username: string, password: string): Promise<string | null> {
  const ip = await visitorIp();
  const allowed = (await allowAttempt(`admin:${ip}`, 6, 15)) && (await allowAttempt("admin", 60, 15));
  if (!allowed) return "Too many attempts. Please wait 15 minutes and try again.";

  const adminPassword = setting("ADMIN_PASSWORD");
  const onThisComputer = new URL(setting("SITE_URL")).hostname === "localhost";
  if (!onThisComputer && adminPassword.length < 16) {
    console.error("ADMIN_PASSWORD must have at least 16 characters on the live site.");
    return "Admin login is switched off until a stronger password is set.";
  }
  const nameOk = same(username, setting("ADMIN_USERNAME"));
  const passwordOk = same(password, adminPassword);
  if (!nameOk || !passwordOk) return "The username or password is not correct.";
  await forgetAttempts(`admin:${ip}`);

  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + ADMIN_HOURS * 3_600_000);
  await saveSession({ token_hash: hashAdminToken(token), role: "admin", customer_id: null, expires_at: expires.toISOString() });
  (await cookies()).set(ADMIN_COOKIE, token, { httpOnly: true, secure: live, sameSite: "strict", path: "/", expires });
  return null;
}

export const isAdmin = cache(async (): Promise<boolean> => {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  const { data, error } = await db
    .from("sessions")
    .select("role")
    .eq("token_hash", hashAdminToken(token))
    .eq("role", "admin")
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();
  if (error) throw new Error(`Could not check the session: ${error.message}`);
  return data !== null;
});

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

export const logoutAdmin = () => endSession(ADMIN_COOKIE, hashAdminToken, "strict");
