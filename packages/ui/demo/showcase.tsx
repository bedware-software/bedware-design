// Страница-витрина ui.html: все образцы живьём, переключатель темы.
// Варианты для выбора владельцем добавляются сюда же отдельным разделом и убираются после решения.
// Те же образцы с именами и якорями — в библиотеке компонентов (library/, npm run library).
import { createRoot } from 'react-dom/client'
import { StoryBody, stories } from './stories'

function App() {
  return (
    <>
      <section id="components">
        <div className="sec-head"><span className="n">1</span><h2>Компоненты</h2></div>
        <p className="muted small">Живые: наводите, нажимайте, ходите Tab. Каждый образец — компонент из <code>packages/ui/src</code>, стили — <code>components/components.css</code>.</p>
        <div className="cards">
          {stories.map((story) => (
            <article className="card" id={story.name} key={story.name}>
              <header><h3>{story.title}</h3><code>{story.name}</code><span>{story.subtitle}</span></header>
              <div className="card__body"><StoryBody story={story} live /></div>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}

createRoot(document.getElementById('app')!).render(<App />)
