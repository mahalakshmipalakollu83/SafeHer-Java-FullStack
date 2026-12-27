
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

import {
  ArrowLeft,
  ShieldAlert,
  Siren,
  Clock,
  MapPin,
  RefreshCw,
  History,
  Mail,
  ExternalLink,
  AlertTriangle
} from 'lucide-react'

import './Alerts.css'

const statusDetails = {
  DEMO: 'Demo alert recorded. No real email was sent.',
  SENT: 'Email submitted to the mail server.',
  PARTIAL: 'Some email submissions were unsuccessful.',
  FAILED: 'Email notification failed.',
  NO_CONTACTS: 'No emergency contacts were available.',
  PENDING: 'Notification processing is pending.'
}

function Alerts() {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [authenticated, setAuthenticated] = useState(false)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('ALL')

  const loadAlerts = async () => {
    const response = await axios.get('/api/sos')

    if (!Array.isArray(response.data)) {
      throw new Error('Invalid alert response')
    }

    const sorted = [...response.data].sort(
      (a, b) => b.alertId - a.alertId
    )

    setAlerts(sorted)
  }

  useEffect(() => {
    const initialize = async () => {
      try {
        const me = await axios.get('/api/auth/me')

        if (!me.data?.email) return

        setAuthenticated(true)

        await loadAlerts()

      } catch {
        setError('Unable to load SOS alert history.')
      } finally {
        setLoading(false)
      }
    }

    initialize()
  }, [])

  const refreshAlerts = async () => {
    setRefreshing(true)
    setError('')

    try {
      await loadAlerts()
    } catch {
      setError('Unable to refresh alert history.')
    } finally {
      setRefreshing(false)
    }
  }

  const isAutomatic = (alert) => {
    return (alert.message || '')
      .toLowerCase()
      .startsWith('safeher automatic safety alert:')
  }

  const automaticCount = alerts.filter(isAutomatic).length

  const manualCount = alerts.length - automaticCount

  const filteredAlerts = alerts.filter(alert => {
    if (filter === 'AUTOMATIC') {
      return isAutomatic(alert)
    }

    if (filter === 'MANUAL') {
      return !isAutomatic(alert)
    }

    return true
  })

  const formatDate = (value) => {
    if (!value) return 'Not available'

    return new Date(value).toLocaleString()
  }

  if (loading) {
    return (
      <div className="dashboard-loading">
        Loading SOS alert history...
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

  return (
    <div className="alerts-page">

      <div className="alerts-container">

        <Link to="/dashboard" className="alerts-back">
          <ArrowLeft size={20} />
          Back to Dashboard
        </Link>

        <header className="alerts-header">

          <div>
            <h1>SOS Alert History</h1>
            <p>
              Review your emergency alerts and notification status.
            </p>
          </div>

          <ShieldAlert size={48} />

        </header>

        <div className="alerts-notice">

          <AlertTriangle size={24} />

          <p>
            SafeHer is an academic safety prototype.
            Demo notifications do not send real emails.
            In an actual emergency in India, call 112.
          </p>

        </div>

        <section className="alerts-stats">

          <div className="alert-stat-card">
            <History size={28} />
            <p>Total Alerts</p>
            <h2>{alerts.length}</h2>
          </div>

          <div className="alert-stat-card">
            <Siren size={28} />
            <p>Manual SOS</p>
            <h2>{manualCount}</h2>
          </div>

          <div className="alert-stat-card">
            <Clock size={28} />
            <p>Automatic SOS</p>
            <h2>{automaticCount}</h2>
          </div>

        </section>

        <div className="alerts-toolbar">

          <div className="alerts-filters">

            {[
              ['ALL', 'All Alerts'],
              ['MANUAL', 'Manual SOS'],
              ['AUTOMATIC', 'Automatic SOS']
            ].map(([value, label]) => (

              <button
                key={value}
                className={
                  `alert-filter ${filter === value ? 'selected' : ''}`
                }
                onClick={() => setFilter(value)}
              >
                {label}
              </button>

            ))}

          </div>

          <button
            className="alerts-refresh"
            onClick={refreshAlerts}
            disabled={refreshing}
          >
            <RefreshCw size={18} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </button>

        </div>

        {error && (
          <div className="alerts-error" role="alert">
            {error}
          </div>
        )}

        {filteredAlerts.length === 0 ? (

          <div className="alerts-empty">
            <ShieldAlert size={48} />
            <h3>
              {error
                ? 'Alert history unavailable'
                : 'No SOS alerts found'}
            </h3>
            <p>
              {error
                ? 'Try refreshing the page.'
                : 'Your emergency alert records will appear here.'}
            </p>
          </div>

        ) : (

          <div className="alerts-list">

            {filteredAlerts.map(alert => {

              const automatic = isAutomatic(alert)

              const hasLocation =
                alert.latitude != null &&
                alert.longitude != null &&
                Number.isFinite(Number(alert.latitude)) &&
                Number.isFinite(Number(alert.longitude))

              const status = alert.status || 'UNKNOWN'

              return (

                <article
                  className="alert-history-card"
                  key={alert.alertId}
                >

                  <div className="alert-card-header">

                    <div className="alert-card-title">

                      <div className="alert-type-icon">
                        {automatic
                          ? <Clock size={25} />
                          : <Siren size={25} />}
                      </div>

                      <div>
                        <h3>
                          {automatic
                            ? 'Automatic Safety Alert'
                            : 'Manual SOS Alert'}
                        </h3>

                        <small>
                          Alert #{alert.alertId}
                        </small>
                      </div>

                    </div>

                    <span
                      className={
                        `alert-status ${status.toLowerCase()}`
                      }
                    >
                      {status.replaceAll('_', ' ')}
                    </span>

                  </div>

                  <div className="alert-date">
                    <Clock size={18} />
                    {formatDate(alert.createdAt)}
                  </div>

                  <div className="alert-message">

                    <h4>Emergency Message</h4>

                    <p>
                      {alert.message || 'No message available.'}
                    </p>

                  </div>

                  <div className="alert-location">

                    <MapPin size={22} />

                    <div>

                      <h4>Location Information</h4>

                      {hasLocation ? (

                        <>
                          <p>
                            Latitude: {alert.latitude}
                          </p>

                          <p>
                            Longitude: {alert.longitude}
                          </p>

                          <a
                            href={
                              `https://www.google.com/maps?q=${Number(alert.latitude)},${Number(alert.longitude)}`
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="alert-map-link"
                          >
                            View on Google Maps
                            <ExternalLink size={15} />
                          </a>
                        </>

                      ) : (

                        <p>
                          GPS location was not available
                          for this alert.
                        </p>

                      )}

                    </div>

                  </div>

                  <div className="alert-notification">

                    <Mail size={22} />

                    <div>

                      <h4>Notification Status</h4>

                      <p>
                        {statusDetails[status] ||
                          'Notification status is unknown.'}
                      </p>

                    </div>

                  </div>

                </article>

              )
            })}

          </div>

        )}

      </div>

    </div>
  )
}

export default Alerts
