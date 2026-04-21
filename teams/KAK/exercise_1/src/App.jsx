import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './components/Dashboard'
import Bills from './components/Bills'
import Income from './components/Income'
import Accounts from './components/Accounts'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="bills" element={<Bills />} />
        <Route path="income" element={<Income />} />
        <Route path="accounts" element={<Accounts />} />
      </Route>
    </Routes>
  )
}

export default App
