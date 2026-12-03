// Образцы в статичный HTML — для превью дизайн-системы (tools/build-design-system.mjs).
import { renderToStaticMarkup } from 'react-dom/server'
import { StoryBody, stories } from './stories'

export const previews = stories.map((story) => ({
  name: story.name, title: story.title, group: story.group, height: story.height, subtitle: story.subtitle,
  html: renderToStaticMarkup(<StoryBody story={story} />),
}))
