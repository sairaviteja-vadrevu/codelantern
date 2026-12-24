// Stands in for your real database, so the example runs on its own
const products = { 1: { id: 1, name: 'Mug', price: 12 } }
const slow = () => new Promise((done) => setTimeout(done, 200))

export async function findProduct(id) {
  await slow()
  return products[id]
}

export async function savePrice(id, price) {
  await slow()
  products[id].price = price
  return products[id]
}
