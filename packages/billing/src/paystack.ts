const PAYSTACK_BASE = "https://api.paystack.co";

function paystackHeaders() {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) throw new Error("PAYSTACK_SECRET_KEY is not set");
  return {
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
  };
}

async function paystackFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${PAYSTACK_BASE}${path}`, {
    ...options,
    headers: { ...paystackHeaders(), ...options?.headers },
  });
  const json = await res.json();
  if (!json.status) throw new Error(json.message ?? "Paystack error");
  return json.data as T;
}

// --- Subaccounts ---

export interface CreateSubaccountParams {
  business_name: string;
  settlement_bank: string;   // bank code from Paystack's bank list
  account_number: string;
  percentage_charge: number; // platform's cut e.g. 5 for 5%
  primary_contact_email?: string;
  primary_contact_name?: string;
  primary_contact_phone?: string;
}

export interface SubaccountData {
  subaccount_code: string;
  business_name: string;
  account_number: string;
  settlement_bank: string;
}

export async function createSubaccount(
  params: CreateSubaccountParams
): Promise<SubaccountData> {
  return paystackFetch<SubaccountData>("/subaccount", {
    method: "POST",
    body: JSON.stringify(params),
  });
}

// --- Transactions ---

export interface InitializeTransactionParams {
  email: string;
  amount: number;             // in pesewas (kobo equivalent)
  subaccount: string;         // store's subaccount_code
  channels: ("mobile_money" | "card" | "bank")[];
  callback_url?: string;
  metadata?: Record<string, unknown>;
  split_code?: string;
  /**
   * Exact platform cut for this transaction, in pesewas. Orderly's commission
   * is 5% of NET PROFIT (revenue - cost - shipping), not gross sale, so it
   * varies per order by margin — the subaccount's own percentage_charge (a
   * flat % of the gross amount) can't express that. Passing transaction_charge
   * overrides the subaccount's default split for this transaction only.
   */
  transaction_charge?: number;
}

export interface TransactionInitData {
  authorization_url: string;
  access_code: string;
  reference: string;
}

export async function initializeTransaction(
  params: InitializeTransactionParams
): Promise<TransactionInitData> {
  return paystackFetch<TransactionInitData>("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({
      ...params,
      bearer: "subaccount",   // merchant bears Paystack fees, not platform
    }),
  });
}

export interface VerifiedTransaction {
  reference: string;
  status: "success" | "failed" | "abandoned";
  amount: number;
  paid_at: string;
  channel: string;
  authorization: Record<string, unknown>;
  metadata: Record<string, unknown>;
  subaccount: { subaccount_code: string };
}

export async function verifyTransaction(
  reference: string
): Promise<VerifiedTransaction> {
  return paystackFetch<VerifiedTransaction>(`/transaction/verify/${reference}`);
}