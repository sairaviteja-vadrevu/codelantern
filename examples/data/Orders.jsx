import { useInfiniteQuery } from '@tanstack/react-query'

const getPage = async ({ pageParam }) => {
  const from = pageParam ? `?before=${pageParam}` : ''
  const res = await fetch(`/api/orders${from}`)
  if (!res.ok) throw new Error('Could not load your orders')
  return res.json() // { orders: [...], next: 41 }
}

export function Orders() {
  const list = useInfiniteQuery({
    queryKey: ['orders'],
    queryFn: getPage,
    initialPageParam: null,
    getNextPageParam: (page) => page.next, // null means there is no more
  })

  if (list.isPending) return <p>Loading</p>
  if (list.isError) return <p>{list.error.message}</p>

  const orders = list.data.pages.flatMap((page) => page.orders)
  if (orders.length === 0) return <p>No orders yet</p>

  return (
    <>
      <ul>{orders.map((o) => <li key={o.id}>{o.item}</li>)}</ul>
      {list.hasNextPage && (
        <button disabled={list.isFetchingNextPage} onClick={() => list.fetchNextPage()}>
          Show more
        </button>
      )}
    </>
  )
}
