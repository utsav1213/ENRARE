"use client";

import { useState } from "react";
import { createCustomerAction, deleteCustomerAction, newPasswordAction, setAccessTimeAction } from "@/app/admin-actions";
import { showMobile, whatsAppLink, whatsAppMessage, type AdminCustomer, type NewAccess } from "@/lib/access";
import { Buttons, DeleteDialog, Dialog, inputClass, outlineButton, Problem, useChange } from "./admin-ui";
import { Icon } from "./icons";

type Open =
  | { kind: "new" }
  | { kind: "send"; access: NewAccess }
  | { kind: "time" | "password" | "delete"; customer: AdminCustomer }
  | null;

export function AdminCustomers({ customers }: { customers: AdminCustomer[] }) {
  const [open, setOpen] = useState<Open>(null);
  const [search, setSearch] = useState("");
  const close = () => setOpen(null);
  const send = (access: NewAccess) => setOpen({ kind: "send", access });
  const text = search.trim().toLowerCase();
  const digits = text.replace(/\D/g, "");
  const visible = customers.filter((c) => !text || c.businessName.toLowerCase().includes(text) || c.loginId.toLowerCase().includes(text) || (digits !== "" && c.mobile.includes(digits)));

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 lg:px-10 lg:py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[24px] uppercase leading-tight lg:text-[28px]">Customers</h1>
        <button type="button" onClick={() => setOpen({ kind: "new" })} className="btn-dark">New customer</button>
      </div>
      <label className="mb-6 flex w-full items-center gap-2 border-b border-ink/40 focus-within:border-ink sm:w-72">
        <Icon name="search" size={18} />
        <span className="sr-only">Search by name, login ID or mobile number</span>
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, ID or mobile" maxLength={60} className="w-full py-2 outline-none" />
      </label>

      {visible.length === 0 ? (
        <p className="bg-tile px-4 py-24 text-center font-light">{text ? "No customers match your search." : "No customers yet."}</p>
      ) : (
        <ul aria-label="Customers" className="space-y-2">
          {visible.map((c) => <CustomerRow key={c.id} customer={c} onOpen={(kind) => setOpen({ kind, customer: c })} />)}
        </ul>
      )}

      {open?.kind === "new" && <NewCustomerDialog onCreated={send} onClose={close} />}
      {open?.kind === "send" && <SendDialog access={open.access} onClose={close} />}
      {open?.kind === "time" && <TimeDialog customer={open.customer} onClose={close} />}
      {open?.kind === "password" && <PasswordDialog customer={open.customer} onCreated={send} onClose={close} />}
      {open?.kind === "delete" && (
        <DeleteDialog
          title={`Delete ${open.customer.businessName}?`}
          text="They will lose access straight away. Selections they already submitted are kept."
          work={() => deleteCustomerAction(open.customer.id)}
          onClose={close}
        />
      )}
    </div>
  );
}

function CustomerRow({ customer, onOpen }: { customer: AdminCustomer; onOpen: (kind: "time" | "password" | "delete") => void }) {
  const link = "py-2 underline underline-offset-4";
  return (
    <li className="bg-tile p-4 lg:px-6">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-1">
        <div className="min-w-0">
          <h2 className="break-words text-lg">{customer.businessName}</h2>
          <p className="font-light text-muted">{customer.loginId} · {showMobile(customer.mobile)}</p>
        </div>
        <p className="flex items-center gap-3">
          {customer.active && <span className="font-light">{customer.lifetime ? "Lifetime access" : customer.timeLeft}</span>}
          <span className={`border border-ink px-2.5 py-0.5 text-sm ${customer.active ? "bg-ink text-white" : ""}`}>{customer.active ? "Active" : "Ended"}</span>
        </p>
      </div>
      <div className="mt-2 flex flex-wrap gap-x-6">
        <button type="button" aria-label={`Change access time for ${customer.businessName}`} onClick={() => onOpen("time")} className={link}>Access time</button>
        <button type="button" aria-label={`New password for ${customer.businessName}`} onClick={() => onOpen("password")} className={link}>New password</button>
        <button type="button" aria-label={`Delete ${customer.businessName}`} onClick={() => onOpen("delete")} className={link}>Delete</button>
      </div>
    </li>
  );
}

const units = { minutes: 1, hours: 60, days: 1440 };

/** Returns minutes, or null for lifetime. */
function readTime(form: FormData): number | null {
  if (form.get("access") === "lifetime") return null;
  return Number(form.get("amount")) * units[form.get("unit") as keyof typeof units];
}

function TimeFields({ lifetime = false }: { lifetime?: boolean }) {
  const [limited, setLimited] = useState(!lifetime);
  return (
    <fieldset>
      <legend className="mb-1">Access</legend>
      <div className="grid grid-cols-2">
        {[["limited", "Limited time"], ["lifetime", "Lifetime"]].map(([value, label]) => (
          <label key={value} className="-ml-px cursor-pointer border border-ink/40 py-2.5 text-center first:ml-0 has-checked:bg-ink has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
            <input type="radio" name="access" value={value} checked={limited === (value === "limited")} onChange={() => setLimited(value === "limited")} className="sr-only" />
            {label}
          </label>
        ))}
      </div>
      {limited && (
        <div className="mt-3 grid grid-cols-2 gap-4">
          <label className="block">
            How long
            <input required type="number" inputMode="numeric" name="amount" min={1} max={9999} step={1} defaultValue={24} className={inputClass} />
          </label>
          <label className="block">
            Unit
            <select name="unit" defaultValue="hours" className={inputClass}>
              <option value="minutes">Minutes</option>
              <option value="hours">Hours</option>
              <option value="days">Days</option>
            </select>
          </label>
          <p className="col-span-2 -mt-2 text-sm font-light text-muted">Counts from the moment you save.</p>
        </div>
      )}
    </fieldset>
  );
}

function NewCustomerDialog({ onCreated, onClose }: { onCreated: (access: NewAccess) => void; onClose: () => void }) {
  const { pending, error, run } = useChange();
  return (
    <Dialog title="New customer" busy={pending} onClose={onClose}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          run(async () => {
            const result = await createCustomerAction(String(form.get("name")), String(form.get("loginId")), String(form.get("mobile")), readTime(form));
            if ("error" in result) return result.error;
            onCreated(result);
            return null;
          });
        }}
      >
        <label className="block">
          Business name
          <input required name="name" maxLength={120} autoComplete="off" className={inputClass} />
        </label>
        <label className="block">
          Login ID (optional)
          <input name="loginId" maxLength={20} autoComplete="off" autoCapitalize="characters" spellCheck={false} className={`${inputClass} uppercase`} />
          <span className="mt-1 block text-sm font-light text-muted">Letters and numbers. Leave it empty and we make one.</span>
        </label>
        <label className="block">
          WhatsApp mobile number
          <input required type="tel" name="mobile" maxLength={30} autoComplete="off" placeholder="98765 43210" className={inputClass} />
          <span className="mt-1 block text-sm font-light text-muted">For numbers outside India, include the country code.</span>
        </label>
        <TimeFields />
        <Problem text={error} />
        <Buttons pending={pending} action="Create access" onClose={onClose} />
      </form>
    </Dialog>
  );
}

function TimeDialog({ customer, onClose }: { customer: AdminCustomer; onClose: () => void }) {
  const { pending, error, run } = useChange(onClose);
  return (
    <Dialog title="Access time" busy={pending} onClose={onClose}>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); const form = new FormData(e.currentTarget); run(() => setAccessTimeAction(customer.id, readTime(form))); }}>
        <p className="font-light">{customer.businessName} keeps the same link and password.</p>
        <TimeFields lifetime={customer.lifetime} />
        <Problem text={error} />
        <Buttons pending={pending} action="Save" onClose={onClose} />
      </form>
    </Dialog>
  );
}

function PasswordDialog({ customer, onCreated, onClose }: { customer: AdminCustomer; onCreated: (access: NewAccess) => void; onClose: () => void }) {
  const { pending, error, run } = useChange();
  return (
    <Dialog title="New password" busy={pending} onClose={onClose}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const minutes = customer.active ? undefined : readTime(new FormData(e.currentTarget));
          run(async () => {
            const result = await newPasswordAction(customer.id, minutes);
            if ("error" in result) return result.error;
            onCreated(result);
            return null;
          });
        }}
      >
        <p className="font-light">{customer.businessName} will get a new link and password. The old ones stop working and they are logged out.{customer.active && (customer.lifetime ? " They keep lifetime access." : ` They keep the time they have: ${customer.timeLeft}.`)}</p>
        {!customer.active && <TimeFields />}
        <Problem text={error} />
        <Buttons pending={pending} action="Create new" onClose={onClose} />
      </form>
    </Dialog>
  );
}

function SendDialog({ access, onClose }: { access: NewAccess; onClose: () => void }) {
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);
  const testOnly = new URL(access.link).hostname === "localhost";
  return (
    <Dialog title="Send access" busy={false} onClose={onClose}>
      <div className="space-y-4">
        <p>Send this now. For safety, the password is not shown again.</p>
        <p className="whitespace-pre-wrap break-words bg-tile p-4 font-light">{whatsAppMessage(access)}</p>
        {testOnly && <p className="border border-line p-3 text-sm">Test only: this link opens on this computer. Real links work once the website is online.</p>}
        <a href={whatsAppLink(access)} target="_blank" rel="noopener noreferrer" className="btn-dark w-full">Send on WhatsApp</a>
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={() => navigator.clipboard.writeText(whatsAppMessage(access)).then(() => setCopied("yes"), () => setCopied("failed"))} className={outlineButton}>{copied === "yes" ? "Copied" : "Copy message"}</button>
          <button type="button" onClick={onClose} className={outlineButton}>Done</button>
        </div>
        <p role="status" className={copied === "failed" ? "text-sm" : "sr-only"}>{copied === "failed" ? "Could not copy. Please select the message and copy it." : copied === "yes" ? "Message copied" : ""}</p>
      </div>
    </Dialog>
  );
}
