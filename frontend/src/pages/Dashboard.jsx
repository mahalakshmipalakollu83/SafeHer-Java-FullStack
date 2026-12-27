
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import {
  ShieldCheck,
  Users,
  MapPin,
  Siren,
  History,
  UserPlus,
  Route,
  Bell,
  Home,
  LogOut
} from 'lucide-react'

import './Dashboard.css'

function Dashboard() {
  const navigate = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)
  const [user, setUser] = useState(null)
  const [contacts, setContacts] = useState([])
  const [journeys, setJourneys] = useState([])
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadDashboard = async () => {
    try {
      const me = await axios.get('/api/auth/me')

      if (!me.data?.email) {
        setUser(null)
        return
      }

      setUser(me.data)

      const [c, j, a] = await Promise.all([
        axios.get('/api/contacts'),
        axios.get('/api/journeys'),
        axios.get('/api/sos')
      ])

      if (![c.data, j.data, a.data].every(Array.isArray)) {
        throw new Error('Invalid API response')
      }

      setContacts(c.data)
      setJourneys(j.data)
      setAlerts(a.data)
      setError('')

    } catch {
      setError('Unable to load dashboard data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      loadDashboard()
    }, 0)

    return () => clearTimeout(timer)
  }, [])

  const handleLogout = async () => {
    if (loggingOut || sending) return

    if (!window.confirm('Are you sure you want to logout?')) {
      return
    }

    setLoggingOut(true)
    setError('')

    try {
      const csrf = await axios.get('/api/auth/csrf')

      await axios.post('/api/auth/logout', null, {
        headers: {
          [csrf.data.headerName]: csrf.data.token
        }
      })

      setUser(null)
      setContacts([])
      setJourneys([])
      setAlerts([])

      navigate('/login', { replace: true })

    } catch {
      setError('Unable to logout. Please try again.')
    } finally {
      setLoggingOut(false)
    }
  }

  const getLocation = () => {
    return new Promise(resolve => {
      if (!navigator.geolocation) {
        resolve(null)
        return
      }

      navigator.geolocation.getCurrentPosition(
        position => resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        }),
        () => resolve(null),
        {
          enableHighAccuracy: true,
          timeout: 8000,
          maximumAge: 0
        }
      )
    })
  }

  const sendSOS = async () => {
    if (sending) return

    const confirmed = window.confirm(
      'Create a SafeHer emergency alert?'
    )

    if (!confirmed) return

    setSending(true)
    setMessage('')
    setError('')

    try {
      const location = await getLocation()
      const csrf = await axios.get('/api/auth/csrf')

      const response = await axios.post(
        '/api/sos',
        {
          latitude: location?.latitude ?? null,
          longitude: location?.longitude ?? null,
          message: 'Emergency! I need help.'
        },
        {
          headers: {
            [csrf.data.headerName]: csrf.data.token
          }
        }
      )

      const status = response.data?.status

      const messages = {
        DEMO: 'Demo SOS alert recorded. No real email was sent.',
        SENT: 'SOS email submitted successfully.',
        PARTIAL: 'Only some contact emails were submitted.',
        FAILED: 'SOS recorded, but email delivery failed.',
        NO_CONTACTS: 'SOS recorded. No emergency contacts found.',
        PENDING: 'SOS recorded. Notification is pending.'
      }

      setMessage(
        messages[status] || 'Please check your alert history.'
      )

      await loadDashboard()

    } catch {
      setError(
        'Unable to confirm the SOS result. Check alert history before retrying.'
      )
    } finally {
      setSending(false)
    }
  }

  if (loading) {
    return (
      <div className="dashboard-loading">
        Loading your safety dashboard...
      </div>
    )
  }

  if (!user) {
    return (
      <div className="dashboard-loading">
        <h2>Please login to continue</h2>
        <Link to="/login" className="primary-button">
          Login
        </Link>
      </div>
    )
  }

  const activeJourneys = journeys.filter(
    journey => journey.status === 'ACTIVE'
  )

  return (
    <div className="dashboard">

      <aside className="dashboard-sidebar">

        <Link to="/" className="dashboard-brand">
          <ShieldCheck size={32} />
          SafeHer
        </Link>

        <div className="sidebar-label">MAIN MENU</div>

        <nav className="dashboard-menu">

          <Link to="/dashboard" className="active">
            <Home size={21} /> Dashboard
          </Link>

          <Link to="/contacts">
            <Users size={21} /> Emergency Contacts
          </Link>

          <Link to="/journeys">
            <Route size={21} /> Safe Journey
          </Link>

          <Link to="/alerts">
            <History size={21} /> Alert History
          </Link>

          <Link to="/">
            <ShieldCheck size={21} /> Homepage
          </Link>

          <button
            type="button"
            className="dashboard-logout"
            onClick={handleLogout}
            disabled={loggingOut || sending}
          >
            <LogOut size={21} />
            {loggingOut ? 'Logging out...' : 'Logout'}
          </button>

        </nav>

        <div className="sidebar-note">
          <ShieldCheck size={28} />
          <strong>Your safety matters.</strong>
          <small>Stay aware. Stay connected.</small>
        </div>

      </aside>

      <main className="dashboard-main">

        <header className="dashboard-header">

          <div>
            <h1>Welcome to SafeHer</h1>
            <p>{user.email}</p>
          </div>

          <div className="dashboard-profile">
            <Bell size={23} />
            <span>
              {user.email.charAt(0).toUpperCase()}
            </span>
          </div>

        </header>

        <div className="dashboard-notice">
          Academic prototype - Demo notification mode.
          For real emergencies in India, call 112.
        </div>

        <section className="dashboard-stats">

          <div className="stat-card">
            <div className="stat-icon">
              <Users size={28} />
            </div>
            <div>
              <p>Trusted Contacts</p>
              <h2>{contacts.length}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <MapPin size={28} />
            </div>
            <div>
              <p>Active Journeys</p>
              <h2>{activeJourneys.length}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <Siren size={28} />
            </div>
            <div>
              <p>SOS Alerts</p>
              <h2>{alerts.length}</h2>
            </div>
          </div>

        </section>

        <section className="sos-panel">

          <h2>Emergency Assistance</h2>

          <p>
            Create an SOS alert with your available GPS location.
          </p>

          <button
            className="sos-button"
            onClick={sendSOS}
            disabled={sending || loggingOut}
          >
            <Siren size={42} />
            <strong>{sending ? 'WAIT' : 'SOS'}</strong>
            <small>{sending ? 'Processing...' : 'Tap for Help'}</small>
          </button>

          <p>Location permission may be requested.</p>

          {message && (
            <div className="dashboard-message" role="status">
              {message}
            </div>
          )}

          {error && (
            <div className="dashboard-error" role="alert">
              {error}
            </div>
          )}

        </section>

        <h2 className="quick-title">Quick Actions</h2>

        <section className="quick-actions">

          <Link to="/journeys" className="action-card">
            <MapPin size={30} />
            <h3>Start Safe Journey</h3>
            <p>Set your expected arrival time.</p>
          </Link>

          <Link to="/contacts" className="action-card">
            <UserPlus size={30} />
            <h3>Add Emergency Contact</h3>
            <p>Build your trusted network.</p>
          </Link>

          <Link to="/alerts" className="action-card">
            <History size={30} />
            <h3>View Alert History</h3>
            <p>Review previous SOS alerts.</p>
          </Link>

          <Link to="/journeys" className="action-card">
            <Route size={30} />
            <h3>Journey History</h3>
            <p>Review your journey activity.</p>
          </Link>

        </section>

        <section className="recent-activity">

          <h2>Recent SOS Activity</h2>

          {alerts.length === 0 ? (
            <p>No emergency alerts recorded yet.</p>
          ) : (
            alerts.slice(0, 3).map(alert => (
              <div
                className="activity-row"
                key={alert.alertId}
              >
                <Siren size={22} />

                <div>
                  <strong>{alert.message}</strong>
                  <p>
                    {new Date(alert.createdAt).toLocaleString()}
                  </p>
                </div>

                <span className="activity-status">
                  {alert.status}
                </span>

              </div>
            ))
          )}

        </section>

      </main>

    </div>
  )
}

export default Dashboard
