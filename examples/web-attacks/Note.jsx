import DOMPurify from 'dompurify'

// React does not check addresses for you. "javascript:…" in a link would run.
function safeLink(url) {
  try {
    const { protocol, href } = new URL(url, location.href)
    return ['http:', 'https:'].includes(protocol) ? href : null
  } catch {
    return null
  }
}

export function Note({ note }) {
  const link = note.link && safeLink(note.link)
  return (
    <article>
      <h3>{note.author}</h3>
      {/* Normal text: React makes it harmless by itself */}
      <p>{note.text}</p>
      {/* Text with formatting: clean it first, every single time */}
      {note.html && <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(note.html) }} />}
      {link && <a href={link} rel="noopener noreferrer nofollow">Read more</a>}
    </article>
  )
}
