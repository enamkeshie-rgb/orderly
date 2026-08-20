export interface OrderLineForProfit {
  unitPricePesewas: number;
  costPricePesewas: number;
  quantity: number;
}

export interface CommissionSplit {
  profit_pesewas: number;         // (selling - cost) * qty, summed across items, minus shipping
  commission_rate: number;
  commission_pesewas: number;     // platform's 5% cut of the profit
  net_to_seller_pesewas: number;  // what the seller keeps from the profit
}

/**
 * Calculate the platform commission from NET PROFIT, not the gross sale.
 * Net profit = sum(selling price * qty) - sum(cost price * qty) - shipping cost.
 * All amounts are integers in pesewas (GHS x 100).
 */
export function calculateCommission(
  items: OrderLineForProfit[],
  shippingCostPesewas: number = 0,
  commissionRate: number = 0.05
): CommissionSplit {
  const revenue = items.reduce((sum, item) => sum + item.unitPricePesewas * item.quantity, 0);
  const cost = items.reduce((sum, item) => sum + item.costPricePesewas * item.quantity, 0);
  const profit_pesewas = revenue - cost - shippingCostPesewas;

  const commission_pesewas = Math.round(profit_pesewas * commissionRate);
  const net_to_seller_pesewas = profit_pesewas - commission_pesewas;

  return {
    profit_pesewas,
    commission_rate: commissionRate,
    commission_pesewas,
    net_to_seller_pesewas,
  };
}

/** Convert GHS to pesewas */
export function ghsToPesewas(ghs: number): number {
  return Math.round(ghs * 100);
}

/** Convert pesewas to GHS display string */
export function pesewasToGhs(pesewas: number): string {
  return (pesewas / 100).toFixed(2);
}
