import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

const getProduct = async (id) => {
  const res = await fetch(`/api/products/${id}`)
  if (!res.ok) throw new Error('Could not load the product')
  return res.json()
}

const savePrice = ({ id, price }) =>
  fetch(`/api/products/${id}/price`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ price }),
  }).then((res) => {
    if (!res.ok) throw new Error('Could not save the price')
  })

export function Product({ id }) {
  const queryClient = useQueryClient()

  const product = useQuery({
    queryKey: ['product', id], // the label on the shelf
    queryFn: () => getProduct(id),
    staleTime: 60_000, // trust the copy for a minute
  })

  const raise = useMutation({
    mutationFn: savePrice,
    // The original changed, so fetch a fresh copy
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['product', id] }),
  })

  if (product.isPending) return <p>Loading</p>
  if (product.isError) return <p>{product.error.message}</p>

  return (
    <article>
      <h2>{product.data.name}</h2>
      <p>Price: {product.data.price}</p>
      <button onClick={() => raise.mutate({ id, price: product.data.price + 5 })}>
        Raise the price
      </button>
    </article>
  )
}
