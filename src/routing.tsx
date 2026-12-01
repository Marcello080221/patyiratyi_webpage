import { BrowserRouter, Routes, Route } from 'react-router-dom'
import App from './App'
import Bio from './Bio'
import Game from './Game'

const Routing = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App/>}></Route>
        <Route path="/Bio" element={<Bio/>}></Route>
        <Route path="/Game" element={<Game/>}></Route>
      </Routes>
    </BrowserRouter>
  )
}

export default Routing