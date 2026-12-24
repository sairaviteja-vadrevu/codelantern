import { useEffect } from 'react'
import { useParams } from 'react-router'
import { storyBySlug } from '../data/stories'
import { Tale } from '../ui/Tale'
import NotFound from './NotFound'

export default function StoryPage() {
  const story = storyBySlug(useParams().slug)
  useEffect(() => { if (story) document.title = `${story.title} | Ten Hops` }, [story])
  return story ? <main id="main"><div className="wrap tale-home"><Tale key={story.slug} story={story} /></div></main> : <NotFound />
}
