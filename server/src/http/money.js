// The only place that computes money (R3). All amounts are integer VND.
export const DEPOSIT_RATE = 0.3

// package: { price, pricing: 'fixed' | 'per_person' }
export function packageTotal(pkg, headcount) {
  if (pkg.pricing === 'per_person') {
    if (!Number.isInteger(headcount) || headcount < 1) throw new TypeError('headcount is required for per_person packages')
    return pkg.price * headcount
  }
  return pkg.price
}

export function splitTotal(total) {
  const deposit = Math.round(total * DEPOSIT_RATE)
  return { total, deposit, remaining: total - deposit }
}

// Body fields a client may never send (R3): the server decides the money.
export const MONEY_FIELDS = Object.freeze(['price', 'total', 'deposit', 'remaining', 'amount'])

// Gateway amount: VNPay expects the amount × 100.
export const toGatewayAmount = (amount) => amount * 100
