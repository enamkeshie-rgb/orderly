// Paystack settlement_bank codes. The three mobile money networks are
// well-established Paystack Ghana codes and get written straight to the
// form on selection. The banks' actual Paystack codes aren't verified yet
// (deferred to go-live integration) — picking one just labels the manual
// code field below it; the real submitted value always comes from typing
// the verified code in, never a guessed default.
export const PAYOUT_METHODS = [
  { code: "MTN", label: "MTN Mobile Money", kind: "momo" as const },
  { code: "VOD", label: "Telecel Cash (Vodafone)", kind: "momo" as const },
  { code: "ATL", label: "AirtelTigo Money", kind: "momo" as const },
  { code: "ABSA", label: "Absa Bank Ghana", kind: "bank" as const },
  { code: "GTBANK", label: "Guaranty Trust Bank (GTBank)", kind: "bank" as const },
  { code: "ECOBANK", label: "Ecobank Ghana", kind: "bank" as const },
  { code: "GCB", label: "GCB Bank", kind: "bank" as const },
  { code: "STANBIC", label: "Stanbic Bank", kind: "bank" as const },
  { code: "SCB", label: "Standard Chartered Bank", kind: "bank" as const },
];
