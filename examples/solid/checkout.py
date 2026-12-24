from typing import Protocol


# The promise: anything with a `pay` like this is a way to pay
class Payment(Protocol):
    def pay(self, total: int) -> str: ...  # gives back a receipt number


class Card:
    def __init__(self, bank):
        self.bank = bank

    def pay(self, total: int) -> str:
        return self.bank.charge(total)


class Voucher:
    def __init__(self, balance: int):
        self.balance = balance

    def pay(self, total: int) -> str:
        if total > self.balance:
            raise ValueError('The voucher is not enough')
        self.balance -= total
        return f'voucher-{total}'


# The checkout does not know which one it gets, or how the mail is sent.
# To add a new way to pay, you never open this class.
class Checkout:
    def __init__(self, payment: Payment, send_mail):
        self.payment = payment
        self.send_mail = send_mail

    def buy(self, order) -> str:
        total = sum(item['price'] for item in order['items'])
        receipt = self.payment.pay(total)
        self.send_mail(order['email'], f'Thank you! Receipt: {receipt}')
        return receipt
