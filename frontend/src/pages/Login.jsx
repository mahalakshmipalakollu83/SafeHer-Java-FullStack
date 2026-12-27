
import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import {
  ShieldCheck,
  LogIn,
  ArrowLeft,
  Eye,
  EyeOff
} from 'lucide-react'
import axios from 'axios'
import './Auth.css'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const csrf = await axios.get('/api/auth/csrf')

      const body = new URLSearchParams()
      body.append('email', email.trim())
      body.append('password', password)

      const response = await axios.post(
        '/api/auth/login',
        body,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            [csrf.data.headerName]: csrf.data.token
          }
        }
      )

      if (response.data?.message !== 'Login successful!') {
        throw new Error('Unexpected login response')
      }

      navigate('/dashboard', { replace: true })

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to login. Please check your details.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">

      <div className="auth-banner">
        <ShieldCheck size={85} />

        <h1>Welcome Back</h1>

        <p>
          Stay connected with your trusted people
          and manage your safety wherever you go.
        </p>

        <div className="auth-quote">
          Move Freely. Live Fearlessly.
        </div>

        <small>
          Academic prototype. Emergency notifications
          currently operate in demo mode.
        </small>
      </div>

      <div className="auth-form-section">

        <Link to="/" className="back-home">
          <ArrowLeft size={18} /> Back to Home
        </Link>

        <div className="auth-form-card">

          <div className="auth-icon">
            <LogIn size={30} />
          </div>

          <h2>Login to SafeHer</h2>

          <p>Enter your credentials to continue.</p>

          {location.state?.message && (
            <div className="auth-success" role="status">
              {location.state.message}
            </div>
          )}

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <label htmlFor="email">
              Email Address
            </label>

            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />

            <label htmlFor="password">
              Password
            </label>

            <div style={{ position: 'relative' }}>

              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                style={{ paddingRight: '45px' }}
                required
              />

              <button
                type="button"
                aria-label={
                  showPassword ? 'Hide password' : 'Show password'
                }
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '14px',
                  top: '13px',
                  background: 'transparent',
                  border: 'none',
                  color: '#7c3aed',
                  cursor: 'pointer'
                }}
              >
                {showPassword
                  ? <EyeOff size={20} />
                  : <Eye size={20} />}
              </button>

            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>

          </form>

          <div className="auth-switch">
            Don't have an account?{' '}
            <Link to="/register">Register</Link>
          </div>

        </div>
      </div>
    </div>
  )
}

export default Login
