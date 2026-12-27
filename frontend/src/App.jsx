
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Contacts from './pages/Contacts'
import Journeys from './pages/Journeys'
import Alerts from './pages/Alerts'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/contacts" element={<Contacts />} />
        <Route path="/journeys" element={<Journeys />} />
        <Route path="/alerts" element={<Alerts />} />

        <Route
          path="*"
          element={
            <div className="dashboard-loading">
              <h1>404 - Page Not Found</h1>
              <Link to="/" className="primary-button">
                Return to Home
              </Link>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
