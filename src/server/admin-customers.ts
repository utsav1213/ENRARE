import "server-only";
import { randomBytes } from "node:crypto";
import { accessUntil, timeLeft, type AdminCustomer, type NewAccess } from "@/lib/access";
import { cleanLoginId, cleanMobile, hasAccess, hashLink, isLoginId, requireAdmin, unlockLogin, type Access } from "./auth";
import { db, setting } from "./db";
import { isId } from "./designs";
import { hashPassword, newPassword } from "./password";

type Result = string | null;
type Row = Access & { id: string; business_name: string; login_id: string; mobile: string };
const DUPLICATE = "23505";
const GONE = "This customer no longer exists. Please refresh the page.";
const MAX_MINUTES = 5 * 366 * 24 * 60;

export async function getCustomers(): Promise<AdminCustomer[]> {
  await requireAdmin();
  const size = 1000;
  const rows: Row[] = [];
  // Supabase returns at most 1000 rows at a time.
  for (;;) {
    const { data, error } = await db
      .from("customers")
      .select("id, business_name, login_id, mobile, expires_at, revoked_at")
      .order("created_at", { ascending: false })
      .order("id")
      .range(rows.length, rows.length + size - 1)
      .overrideTypes<Row[], { merge: false }>();
    if (error) throw new Error(`Could not load customers: ${error.message}`);
    rows.push(...data);
    if (data.length < size) break;
  }
  return rows.map((row) => ({
    id: row.id,
    businessName: row.business_name,
    loginId: row.login_id,
    mobile: row.mobile,
    active: hasAccess(row),
    lifetime: !row.expires_at,
    timeLeft: timeLeft(row.expires_at),
  }));
}

/** null means lifetime. Returns undefined when the time is not valid. */
function endTime(minutes: unknown): string | null | undefined {
  if (minutes === null) return null;
  if (typeof minutes !== "number" || !Number.isInteger(minutes) || minutes < 5 || minutes > MAX_MINUTES) return undefined;
  return new Date(Date.now() + minutes * 60_000).toISOString();
}
const BAD_TIME = "Please choose between 5 minutes and 5 years, or lifetime access.";

/**
 * For testing: the password is the last 5 digits of the mobile number, so anyone
 * who knows the number can log in. Set this to false before real customers use
 * the site, then give each customer a new password.
 */
const EASY_PASSWORDS: boolean = true;

async function newLogin(mobile: string) {
  const password = EASY_PASSWORDS ? mobile.slice(-5) : newPassword();
  const code = randomBytes(24).toString("hex"); // Letters and numbers only: chat apps can cut a link at a dash.
  return {
    columns: { password_hash: await hashPassword(password), link_hash: hashLink(code) },
    shown: { password, link: new URL(`/p/${code}`, setting("SITE_URL")).href },
  };
}

/** Without a login ID, the database makes one. */
export async function createCustomer(nameInput: unknown, loginIdInput: unknown, mobileInput: unknown, minutes: unknown): Promise<NewAccess | { error: string }> {
  await requireAdmin();
  const business_name = typeof nameInput === "string" ? nameInput.trim().replace(/\s+/g, " ") : "";
  const loginId = typeof loginIdInput === "string" ? cleanLoginId(loginIdInput) : "";
  const mobile = typeof mobileInput === "string" ? cleanMobile(mobileInput) : "";
  const expires_at = endTime(minutes);
  if (!business_name || business_name.length > 120) return { error: "Please enter a business name of up to 120 characters." };
  if (loginId && !isLoginId(loginId)) return { error: "Please use 4 to 20 letters and numbers for the login ID, with at least one letter." };
  if (!/^\d{10,15}$/.test(mobile)) return { error: "Please enter a 10-digit mobile number. For other countries, include the country code." };
  if (expires_at === undefined) return { error: BAD_TIME };

  const login = await newLogin(mobile);
  const { data, error } = await db
    .from("customers")
    .insert({ business_name, mobile, expires_at, ...(loginId && { login_id: loginId }), ...login.columns })
    .select("login_id")
    .single<{ login_id: string }>();
  if (error?.code === DUPLICATE && error.message.includes("login_id")) {
    return { error: loginId ? "Another customer already uses this login ID. Please choose a different one." : "Could not make a login ID. Please try again." };
  }
  if (error?.code === DUPLICATE) return { error: "This mobile number already has access. Find it in the list to change it." };
  if (error) throw new Error(`Could not add the customer: ${error.message}`);
  return { businessName: business_name, loginId: data.login_id, mobile, access: accessUntil(expires_at), ...login.shown };
}

const endSessions = async (id: string) => {
  const { error } = await db.from("sessions").delete().eq("customer_id", id);
  if (error) throw new Error(`Could not log the customer out: ${error.message}`);
};

/**
 * The old password and link stop working, and the customer is logged out
 * everywhere. If their time is over, `minutes` says how long the new access
 * lasts. If not, they keep the time they have.
 */
export async function resetPassword(id: unknown, minutes: unknown): Promise<NewAccess | { error: string }> {
  await requireAdmin();
  if (!isId(id)) return { error: GONE };
  const { data: customer, error: findError } = await db.from("customers").select("business_name, login_id, mobile, expires_at, revoked_at").eq("id", id).maybeSingle<Row>();
  if (findError) throw new Error(`Could not find the customer: ${findError.message}`);
  if (!customer) return { error: GONE };
  const expires_at = hasAccess(customer) ? customer.expires_at : endTime(minutes);
  if (expires_at === undefined) return { error: `Their access has ended. ${BAD_TIME}` };

  const login = await newLogin(customer.mobile);
  const problem = await change(id, { ...login.columns, expires_at, revoked_at: null });
  if (problem) return { error: problem };
  await Promise.all([endSessions(id), unlockLogin(customer.mobile)]);
  return { businessName: customer.business_name, loginId: customer.login_id, mobile: customer.mobile, access: accessUntil(expires_at), ...login.shown };
}

async function change(id: string, columns: { expires_at: string | null; revoked_at: null; password_hash?: string; link_hash?: string }): Promise<Result> {
  const { data, error } = await db.from("customers").update(columns).eq("id", id).select("id").maybeSingle();
  if (error) throw new Error(`Could not change the customer: ${error.message}`);
  return data ? null : GONE;
}

export async function setAccessTime(id: unknown, minutes: unknown): Promise<Result> {
  await requireAdmin();
  if (!isId(id)) return GONE;
  const expires_at = endTime(minutes);
  return expires_at === undefined ? BAD_TIME : change(id, { expires_at, revoked_at: null });
}

/** Their past submissions are kept. */
export async function deleteCustomer(id: unknown): Promise<Result> {
  await requireAdmin();
  if (!isId(id)) return GONE;
  const { error } = await db.from("customers").delete().eq("id", id);
  if (error) throw new Error(`Could not delete the customer: ${error.message}`);
  return null;
}

/** For the login page behind a private link. The link alone never opens the catalogue. */
export async function findByLink(code: string): Promise<{ id: string; businessName: string; mobile: string; timeLeft: string } | null> {
  if (!/^[\w-]{32,48}$/.test(code)) return null;
  const { data, error } = await db
    .from("customers")
    .select("id, business_name, mobile, expires_at, revoked_at")
    .eq("link_hash", hashLink(code))
    .maybeSingle<Row>();
  if (error) throw new Error(`Could not check the link: ${error.message}`);
  if (!data || !hasAccess(data)) return null;
  return { id: data.id, businessName: data.business_name, mobile: data.mobile, timeLeft: timeLeft(data.expires_at) };
}
