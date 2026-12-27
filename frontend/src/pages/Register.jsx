
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShieldCheck, UserPlus, ArrowLeft } from 'lucide-react'
import axios from 'axios'
import './Auth.css'

function Register() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: ''
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (form.password.length < 12) {
      setError('Password must contain at least 12 characters.')
      return
    }

    setLoading(true)

    try {
      await axios.post('/api/users/register', {
        fullName: form.fullName,
        email: form.email,
        phoneNumber: form.phoneNumber,
        password: form.password
      })

      navigate('/login', {
        state: {
          message: 'Registration successful! Please login.'
        }
      })

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Registration failed. Please check your details.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">

      <div className="auth-banner">
        <ShieldCheck size={85} />

        <h1>Welcome to SafeHer</h1>

        <p>
          Take a step towards safer journeys,
          trusted connections and personal safety.
        </p>

        <div className="auth-quote">
          Your safety. Your confidence.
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
            <UserPlus size={30} />
          </div>

          <h2>Create Your Account</h2>

          <p>Join SafeHer and build your trusted network.</p>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <label htmlFor="fullName">Full Name</label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              placeholder="Enter your full name"
              value={form.fullName}
              onChange={handleChange}
              maxLength={100}
              autoComplete="name"
              required
            />

            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              maxLength={150}
              autoComplete="email"
              required
            />

            <label htmlFor="phoneNumber">Phone Number</label>
            <input
              id="phoneNumber"
              name="phoneNumber"
              type="tel"
              placeholder="Enter your phone number"
              value={form.phoneNumber}
              onChange={handleChange}
              pattern="[+]?[0-9]{10,14}"
              autoComplete="tel"
              required
            />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Minimum 12 characters"
              value={form.password}
              onChange={handleChange}
              minLength={12}
              maxLength={72}
              autoComplete="new-password"
              required
            />

            <label htmlFor="confirmPassword">
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              placeholder="Re-enter your password"
              value={form.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>

          </form>

          <div className="auth-switch">
            Already have an account?{' '}
            <Link to="/login">Login</Link>
          </div>

        </div>
      </div>
    </div>
  )
}

export default Register
