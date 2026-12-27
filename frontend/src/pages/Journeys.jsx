
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import {
  ArrowLeft,
  ShieldCheck,
  MapPin,
  Route,
  Clock,
  CheckCircle,
  AlertTriangle,
  History
} from 'lucide-react'

import './Journeys.css'

const emptyForm = {
  startLocation: '',
  destination: '',
  expectedArrival: ''
}

function Countdown({ arrival }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const remaining = Math.max(
    0,
    Math.ceil((new Date(arrival).getTime() - now) / 1000)
  )

  const hours = Math.floor(remaining / 3600)
  const minutes = Math.floor((remaining % 3600) / 60)
  const seconds = remaining % 60

  const time = [hours, minutes, seconds]
    .map(value => String(value).padStart(2, '0'))
    .join(':')

  return (
    <div className="journey-countdown">
      <p>Time remaining</p>
      <strong>{time}</strong>

      {remaining === 0 && (
        <small>Waiting for server status update...</small>
      )}
    </div>
  )
}

function Journeys() {
  const [currentTime, setCurrentTime] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now())
    }, 1000)

    return () => clearInterval(timer)
  }, [])
  const [journeys, setJourneys] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadJourneys = async () => {
    const response = await axios.get('/api/journeys')

    if (!Array.isArray(response.data)) {
      throw new Error('Invalid journey response')
    }

    setJourneys(response.data)
  }

  useEffect(() => {
    const initialize = async () => {
      try {
        const me = await axios.get('/api/auth/me')

        if (!me.data?.email) return

        setAuthenticated(true)
        await loadJourneys()

      } catch {
        setError('Unable to load journey details.')
      } finally {
        setLoading(false)
      }
    }

    initialize()
  }, [])

  useEffect(() => {
    if (!authenticated) return

    const timer = setInterval(() => {
      loadJourneys().catch(() => {
        setError('Unable to refresh journey status.')
      })
    }, 5000)

    return () => clearInterval(timer)
  }, [authenticated])

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm(previous => ({
      ...previous,
      [name]: value
    }))
  }

  const startJourney = async (e) => {
    e.preventDefault()

    if (saving) return

    setMessage('')
    setError('')

    const arrival = new Date(form.expectedArrival)

    if (
      Number.isNaN(arrival.getTime()) ||
      arrival.getTime() <= currentTime
    ) {
      setError('Expected arrival must be in the future.')
      return
    }

    setSaving(true)

    try {
      const csrf = await axios.get('/api/auth/csrf')

      await axios.post(
        '/api/journeys',
        {
          startLocation: form.startLocation.trim(),
          destination: form.destination.trim(),
          expectedArrival: form.expectedArrival
        },
        {
          headers: {
            [csrf.data.headerName]: csrf.data.token
          }
        }
      )

      setMessage('Safe journey started successfully!')
      setForm(emptyForm)

      await loadJourneys()

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to confirm journey creation. Check your journey list.'
      )
    } finally {
      setSaving(false)
    }
  }

  const completeJourney = async (journeyId) => {
    if (saving) return

    const confirmed = window.confirm(
      'Have you reached your destination safely?'
    )

    if (!confirmed) return

    setSaving(true)
    setMessage('')
    setError('')

    try {
      const csrf = await axios.get('/api/auth/csrf')

      await axios.put(
        `/api/journeys/${journeyId}/complete`,
        null,
        {
          headers: {
            [csrf.data.headerName]: csrf.data.token
          }
        }
      )

      setMessage('Safe arrival confirmed successfully!')

      await loadJourneys()

    } catch {
      setError(
        'Unable to confirm arrival. Check the latest journey status.'
      )

      await loadJourneys().catch(() => {})
    } finally {
      setSaving(false)
    }
  }

  const formatDate = (value) => {
    if (!value) return 'Not available'

    return new Date(value).toLocaleString()
  }

  if (loading) {
    return (
      <div className="dashboard-loading">
        Loading your journeys...
      </div>
    )
  }

  if (!authenticated) {
    return (
      <div className="dashboard-loading">
        <h2>Please login to continue</h2>
        <Link to="/login">Login to SafeHer</Link>
      </div>
    )
  }

  const activeJourneys = journeys.filter(
    journey => journey.status === 'ACTIVE'
  )

  const previousJourneys = journeys.filter(
    journey => journey.status !== 'ACTIVE'
  )

  return (
    <div className="journeys-page">

      <div className="journeys-container">

        <Link to="/dashboard" className="journeys-back">
          <ArrowLeft size={20} />
          Back to Dashboard
        </Link>

        <header className="journeys-header">

          <div>
            <h1>Safe Journey Mode</h1>
            <p>
              Plan your journey and confirm your safe arrival.
            </p>
          </div>

          <ShieldCheck size={48} />

        </header>

        <div className="journey-notice">
          <ShieldCheck size={24} />

          <p>
            SafeHer monitors your expected arrival time.
            If you miss your deadline, an automatic SOS
            alert will be created while the backend is running.
            Notifications currently operate in demo mode.
          </p>
        </div>

        <section className="journey-form-card">

          <div className="journey-section-title">
            <Route size={28} />
            <h2>Start a New Journey</h2>
          </div>

          {message && (
            <div className="journey-success" role="status">
              {message}
            </div>
          )}

          {error && (
            <div className="journey-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={startJourney}>

            <div className="journey-form-grid">

              <div className="journey-field">

                <label htmlFor="startLocation">
                  Starting Location
                </label>

                <input
                  id="startLocation"
                  name="startLocation"
                  placeholder="Enter starting location"
                  value={form.startLocation}
                  onChange={handleChange}
                  maxLength={255}
                  required
                />

              </div>

              <div className="journey-field">

                <label htmlFor="destination">
                  Destination
                </label>

                <input
                  id="destination"
                  name="destination"
                  placeholder="Enter your destination"
                  value={form.destination}
                  onChange={handleChange}
                  maxLength={255}
                  required
                />

              </div>

              <div className="journey-field">

                <label htmlFor="expectedArrival">
                  Expected Arrival Date and Time
                </label>

                <input
                  id="expectedArrival"
                  name="expectedArrival"
                  type="datetime-local"
                  value={form.expectedArrival}
                  onChange={handleChange}
                  required
                />

              </div>

            </div>

            <button
              type="submit"
              className="journey-start-button"
              disabled={saving}
            >
              <Route size={20} />
              {saving ? 'Processing...' : 'Start Safe Journey'}
            </button>

          </form>

        </section>

        <section className="journey-active-section">

          <div className="journey-section-title">
            <MapPin size={28} />
            <h2>Active Journeys ({activeJourneys.length})</h2>
          </div>

          {activeJourneys.length === 0 ? (

            <div className="journey-empty">
              <Route size={45} />
              <h3>No active journeys</h3>
              <p>Start a new journey using the form above.</p>
            </div>

          ) : (

            <div className="journey-list">

              {activeJourneys.map(journey => (

                <article
                  className="journey-card"
                  key={journey.journeyId}
                >

                  <div className="journey-card-header">

                    <h3>Journey #{journey.journeyId}</h3>

                    <span className="journey-status active">
                      ACTIVE
                    </span>

                  </div>

                  <div className="journey-route">

                    <p>
                      <MapPin size={20} />
                      {journey.startLocation}
                    </p>

                    <div className="journey-route-line" />

                    <p>
                      <MapPin size={20} />
                      {journey.destination}
                    </p>

                  </div>

                  <div className="journey-time">

                    <Clock size={19} />

                    <div>
                      <small>Expected arrival</small>
                      <p>
                        {formatDate(journey.expectedArrival)}
                      </p>
                    </div>

                  </div>

                  <Countdown
                    arrival={journey.expectedArrival}
                  />

                  <button
                    className="journey-complete-button"
                    onClick={() =>
                      completeJourney(journey.journeyId)
                    }
                    disabled={
                      saving ||
                      new Date(journey.expectedArrival).getTime()
                        <= currentTime
                    }
                  >
                    <CheckCircle size={20} />
                    I Reached Safely
                  </button>

                </article>

              ))}

            </div>

          )}

        </section>

        <section className="journey-history-section">

          <div className="journey-section-title">
            <History size={28} />
            <h2>Journey History</h2>
          </div>

          {previousJourneys.length === 0 ? (

            <div className="journey-empty">
              <History size={45} />
              <h3>No previous journeys</h3>
            </div>

          ) : (

            <div className="journey-list">

              {previousJourneys.map(journey => (

                <article
                  className="journey-card"
                  key={journey.journeyId}
                >

                  <div className="journey-card-header">

                    <h3>Journey #{journey.journeyId}</h3>

                    <span
                      className={
                        `journey-status ${journey.status.toLowerCase()}`
                      }
                    >
                      {journey.status}
                    </span>

                  </div>

                  <div className="journey-route">

                    <p>
                      <MapPin size={20} />
                      {journey.startLocation}
                    </p>

                    <div className="journey-route-line" />

                    <p>
                      <MapPin size={20} />
                      {journey.destination}
                    </p>

                  </div>

                  <div className="journey-time">
                    <Clock size={19} />

                    <div>
                      <small>Expected arrival</small>
                      <p>
                        {formatDate(journey.expectedArrival)}
                      </p>
                    </div>
                  </div>

                  {journey.status === 'ARRIVED' && (
                    <div className="journey-arrived">
                      <CheckCircle size={20} />

                      <div>
                        <strong>Safe arrival confirmed</strong>
                        <p>
                          {formatDate(journey.actualArrival)}
                        </p>
                      </div>
                    </div>
                  )}

                  {journey.status === 'OVERDUE' && (
                    <div className="journey-overdue">
                      <AlertTriangle size={20} />

                      <div>
                        <strong>Arrival deadline missed</strong>

                        <p>
                          Check SOS Alert History for the
                          automatic alert and notification status.
                        </p>

                        <Link to="/alerts">
                          View Alert History
                        </Link>
                      </div>
                    </div>
                  )}

                </article>

              ))}

            </div>

          )}

        </section>

      </div>

    </div>
  )
}

export default Journeys
