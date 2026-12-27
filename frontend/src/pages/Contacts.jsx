
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import {
  ArrowLeft,
  UserPlus,
  Users,
  Phone,
  Mail,
  Pencil,
  Trash2,
  ShieldCheck
} from 'lucide-react'

import './Contacts.css'

const emptyForm = {
  contactName: '',
  relationship: '',
  phoneNumber: '',
  email: ''
}

function Contacts() {
  const [contacts, setContacts] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [authenticated, setAuthenticated] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const loadContacts = async () => {
    const response = await axios.get('/api/contacts')

    if (!Array.isArray(response.data)) {
      throw new Error('Invalid contact response')
    }

    setContacts(response.data)
  }

  useEffect(() => {
    const initialize = async () => {
      try {
        const me = await axios.get('/api/auth/me')

        if (!me.data?.email) return

        setAuthenticated(true)
        await loadContacts()

      } catch {
        setError('Unable to load contacts. Please login again.')
      } finally {
        setLoading(false)
      }
    }

    initialize()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm(previous => ({
      ...previous,
      [name]: value
    }))
  }

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (saving) return

    setSaving(true)
    setMessage('')
    setError('')

    try {
      const csrf = await axios.get('/api/auth/csrf')

      const config = {
        headers: {
          [csrf.data.headerName]: csrf.data.token
        }
      }

      const payload = {
        contactName: form.contactName.trim(),
        relationship: form.relationship.trim(),
        phoneNumber: form.phoneNumber.trim(),
        email: form.email.trim()
      }

      if (editingId !== null) {
        await axios.put(
          `/api/contacts/${editingId}`,
          payload,
          config
        )

        setMessage('Contact updated successfully!')

      } else {
        await axios.post(
          '/api/contacts',
          payload,
          config
        )

        setMessage('Emergency contact added successfully!')
      }

      resetForm()
      await loadContacts()

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to save or refresh contacts. Check the list before retrying.'
      )
    } finally {
      setSaving(false)
    }
  }

  const editContact = (contact) => {
    setEditingId(contact.contactId)

    setForm({
      contactName: contact.contactName,
      relationship: contact.relationship || '',
      phoneNumber: contact.phoneNumber,
      email: contact.email
    })

    setMessage('')
    setError('')

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  const deleteContact = async (contactId) => {
    if (saving) return

    const confirmed = window.confirm(
      'Are you sure you want to delete this emergency contact?'
    )

    if (!confirmed) return

    setSaving(true)
    setMessage('')
    setError('')

    try {
      const csrf = await axios.get('/api/auth/csrf')

      await axios.delete(
        `/api/contacts/${contactId}`,
        {
          headers: {
            [csrf.data.headerName]: csrf.data.token
          }
        }
      )

      if (editingId === contactId) {
        resetForm()
      }

      setMessage('Contact deleted successfully!')
      await loadContacts()

    } catch {
      setError('Unable to confirm deletion. Refresh the contact list.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="dashboard-loading">
        Loading emergency contacts...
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
    <div className="contacts-page">

      <div className="contacts-container">

        <Link to="/dashboard" className="contacts-back">
          <ArrowLeft size={20} />
          Back to Dashboard
        </Link>

        <header className="contacts-header">

          <div>
            <h1>Emergency Contacts</h1>
            <p>Manage your trusted safety network.</p>
          </div>

          <ShieldCheck size={48} />

        </header>

        <div className="contacts-notice">
          Add people you trust and who have agreed to
          receive your emergency notifications.
          Notifications currently operate in demo mode.
        </div>

        <section className="contact-form-card">

          <div className="contact-section-title">
            <UserPlus size={27} />

            <h2>
              {editingId !== null
                ? 'Edit Emergency Contact'
                : 'Add Emergency Contact'}
            </h2>
          </div>

          {message && (
            <div className="contact-success" role="status">
              {message}
            </div>
          )}

          {error && (
            <div className="contact-error" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <div className="contact-form-grid">

              <div className="contact-field">
                <label htmlFor="contactName">
                  Full Name
                </label>

                <input
                  id="contactName"
                  name="contactName"
                  placeholder="Enter contact name"
                  value={form.contactName}
                  onChange={handleChange}
                  maxLength={100}
                  required
                />
              </div>

              <div className="contact-field">
                <label htmlFor="relationship">
                  Relationship
                </label>

                <select
                  id="relationship"
                  name="relationship"
                  value={form.relationship}
                  onChange={handleChange}
                  required
                >
                  <option value="">
                    Select relationship
                  </option>

                  {[
                    'Mother',
                    'Father',
                    'Sister',
                    'Brother',
                    'Friend',
                    'Guardian',
                    'Spouse',
                    'Other'
                  ].map(item => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="contact-field">
                <label htmlFor="phoneNumber">
                  Phone Number
                </label>

                <input
                  id="phoneNumber"
                  name="phoneNumber"
                  type="tel"
                  placeholder="Enter phone number"
                  value={form.phoneNumber}
                  onChange={handleChange}
                  pattern="[+]?[0-9]{10,14}"
                  title="Enter 10 to 14 digits with an optional +"
                  required
                />
              </div>

              <div className="contact-field">
                <label htmlFor="email">
                  Email Address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Enter email address"
                  value={form.email}
                  onChange={handleChange}
                  maxLength={150}
                  required
                />
              </div>

            </div>

            <div className="contact-form-actions">

              <button
                type="submit"
                className="contact-save"
                disabled={saving}
              >
                <UserPlus size={19} />

                {saving
                  ? 'Processing...'
                  : editingId !== null
                    ? 'Update Contact'
                    : 'Save Contact'}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  className="contact-cancel"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancel
                </button>
              )}

            </div>

          </form>

        </section>

        <section className="contact-list-section">

          <div className="contact-section-title">

            <Users size={27} />

            <h2>Your Trusted Contacts</h2>

            <span className="contact-count">
              {contacts.length}
            </span>

          </div>

          {contacts.length === 0 ? (

            <div className="contacts-empty">
              <Users size={48} />
              <h3>No emergency contacts yet</h3>
              <p>Add your first trusted contact above.</p>
            </div>

          ) : (

            <div className="contacts-list">

              {contacts.map(contact => (

                <article
                  className="contact-card"
                  key={contact.contactId}
                >

                  <div className="contact-card-top">

                    <div className="contact-avatar">
                      {contact.contactName
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <div>
                      <h3>{contact.contactName}</h3>
                      <span className="relationship-tag">
                        {contact.relationship || 'Trusted Contact'}
                      </span>
                    </div>

                  </div>

                  <div className="contact-details">

                    <p>
                      <Phone size={17} />
                      {contact.phoneNumber}
                    </p>

                    <p>
                      <Mail size={17} />
                      {contact.email}
                    </p>

                  </div>

                  <div className="contact-card-actions">

                    <button
                      className="contact-edit"
                      onClick={() => editContact(contact)}
                      disabled={saving}
                    >
                      <Pencil size={16} />
                      Edit
                    </button>

                    <button
                      className="contact-delete"
                      onClick={() =>
                        deleteContact(contact.contactId)
                      }
                      disabled={saving}
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>

                  </div>

                </article>

              ))}

            </div>

          )}

        </section>

      </div>

    </div>
  )
}

export default Contacts
