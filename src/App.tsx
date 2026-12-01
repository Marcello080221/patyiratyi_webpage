import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'
import Game from './Game'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>

      <Game />
    </>
    
  )
}

export default App
