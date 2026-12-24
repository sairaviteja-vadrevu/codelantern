// The API sends a flat list. Each comment knows only its parent.
export function toTree(comments) {
  const byId = new Map(comments.map((c) => [c.id, { ...c, replies: [] }]))
  const top = []
  for (const c of byId.values()) {
    const parent = byId.get(c.parentId)
    if (parent) parent.replies.push(c)
    else top.push(c)
  }
  return top
}

// A comment can hold replies, and a reply is a comment. So it draws itself.
function Comment({ comment }) {
  return (
    <li>
      <p>{comment.text}</p>
      {comment.replies.length > 0 && <List comments={comment.replies} />}
    </li>
  )
}

const List = ({ comments }) => (
  <ul>{comments.map((c) => <Comment key={c.id} comment={c} />)}</ul>
)

export const Comments = ({ comments }) => <List comments={toTree(comments)} />
