import { WoodBackground } from './components/background/WoodBackground'
import { Book } from './components/book/Book'

function App() {
  return (
    <WoodBackground>
      <h1 className="sr-only">Pasaporte LEGO</h1>
      <Book />
    </WoodBackground>
  )
}

export default App
