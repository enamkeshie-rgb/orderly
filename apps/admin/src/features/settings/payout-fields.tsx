"use client";

import { useState } from "react";
import type { UseFormRegister, UseFormSetValue, FieldErrors } from "react-hook-form";
import { Input, Label, Select } from "@orderly/ui/input";
import { PAYOUT_METHODS } from "./payout-options";

interface PayoutFieldsProps<T extends { settlement_bank: string; account_number: string }> {
  register: UseFormRegister<T>;
  setValue: UseFormSetValue<T>;
  errors: FieldErrors<T>;
  defaultBank?: string;
}

export function PayoutFields<T extends { settlement_bank: string; account_number: string }>({
  register,
  setValue,
  errors,
  defaultBank,
}: PayoutFieldsProps<T>) {
  const defaultMethod = PAYOUT_METHODS.find((m) => m.code === defaultBank);
  const [selectedMethod, setSelectedMethod] = useState<string>(
    defaultMethod ? defaultMethod.code : defaultBank ? "__bank__" : ""
  );
  const [manualBankCode, setManualBankCode] = useState(defaultMethod ? "" : (defaultBank ?? ""));

  const method = PAYOUT_METHODS.find((m) => m.code === selectedMethod);
  const isBank = selectedMethod === "__bank__" || method?.kind === "bank";
  const numberLabel = isBank ? "Bank account number" : "Mobile money number";

  function handleMethodChange(value: string) {
    setSelectedMethod(value);
    const picked = PAYOUT_METHODS.find((m) => m.code === value);

    if (picked?.kind === "momo") {
      setValue("settlement_bank" as never, value as never, { shouldValidate: true });
    } else {
      // Bank codes aren't verified yet — never auto-fill a guessed value,
      // require the real Paystack code to be typed in manually.
      setManualBankCode("");
      setValue("settlement_bank" as never, "" as never, { shouldValidate: true });
    }
  }

  function handleManualBankCode(value: string) {
    setManualBankCode(value);
    setValue("settlement_bank" as never, value as never, { shouldValidate: true });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="payout_method">Payout method</Label>
        <Select id="payout_method" value={selectedMethod} onChange={(e) => handleMethodChange(e.target.value)}>
          <option value="">Select a payout method</option>
          <optgroup label="Mobile money">
            {PAYOUT_METHODS.filter((m) => m.kind === "momo").map((m) => (
              <option key={m.code} value={m.code}>
                {m.label}
              </option>
            ))}
          </optgroup>
          <optgroup label="Bank">
            {PAYOUT_METHODS.filter((m) => m.kind === "bank").map((m) => (
              <option key={m.code} value={m.code}>
                {m.label}
              </option>
            ))}
          </optgroup>
        </Select>
        {errors.settlement_bank && (
          <p className="text-xs text-red-600">{String(errors.settlement_bank.message)}</p>
        )}
      </div>

      {isBank && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="bank_code_manual">Paystack bank code</Label>
          <Input
            id="bank_code_manual"
            placeholder="Enter the exact code from Paystack's bank list"
            value={manualBankCode}
            onChange={(e) => handleManualBankCode(e.target.value)}
          />
          <p className="text-xs text-slate-400">
            Not verified yet for {method?.label ?? "this bank"} — check Paystack&apos;s bank list before going live.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="account_number">{numberLabel}</Label>
        <Input
          id="account_number"
          type={isBank ? "text" : "tel"}
          placeholder={isBank ? undefined : "e.g. 0241234567"}
          {...register("account_number" as never)}
        />
        {errors.account_number && <p className="text-xs text-red-600">{String(errors.account_number.message)}</p>}
      </div>
    </div>
  );
}
