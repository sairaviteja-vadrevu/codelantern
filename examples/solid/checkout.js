// Each way to pay is a small object that keeps the same promise:
// it has a `pay(sum)` that gives back a receipt number.
export const card = (bank) => ({
  pay: async (sum) => (await bank.charge(sum)).id,
})

export const voucher = (balance) => ({
  pay: async (sum) => {
    if (sum > balance) throw new Error('The voucher is not enough')
    balance -= sum
    return `voucher-${sum}`
  },
})

// The checkout does not know which one it gets, or how the mail is sent.
// To add a new way to pay, you never open this file.
export class Checkout {
  constructor({ payment, sendMail }) {
    this.payment = payment
    this.sendMail = sendMail
  }

  async buy(order) {
    const sum = order.items.reduce((total, item) => total + item.price, 0)
    const receipt = await this.payment.pay(sum)
    await this.sendMail(order.email, `Thank you! Receipt: ${receipt}`)
    return receipt
  }
}
