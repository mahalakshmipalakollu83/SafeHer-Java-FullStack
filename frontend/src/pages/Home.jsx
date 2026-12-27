
import {
  ShieldCheck,
  MapPin,
  Users,
  Siren,
  ArrowRight,
  HeartHandshake,
  Clock
} from 'lucide-react'

import '../App.css'

function App() {
  const features = [
    {
      icon: Siren,
      title: 'Instant SOS',
      description: 'Create an emergency alert and share your available location with trusted contacts.'
    },
    {
      icon: MapPin,
      title: 'Safe Journey',
      description: 'Set your arrival deadline and automatically trigger an alert if you miss your check-in.'
    },
    {
      icon: Users,
      title: 'Trusted Contacts',
      description: 'Manage your personal emergency contact network in one place.'
    },
    {
      icon: Clock,
      title: 'Alert History',
      description: 'Review your previous emergency alerts and journey activity.'
    }
  ]

  return (
    <div className="safeher">
      <nav className="navbar">
        <a className="brand" href="#home">
          <ShieldCheck size={34} />
          Safe<span>Her</span>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <a href="/login">Login</a>
          <a className="nav-button" href="/register">
            Get Started
          </a>
        </div>
      </nav>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <div className="hero-tag">
              <HeartHandshake size={18} />
              Your safety. Your confidence.
            </div>

            <h1>
              Move Freely.
              <br />
              <span>Live Fearlessly.</span>
            </h1>

            <p>
              SafeHer is a proactive women's safety
              platform designed to help you stay
              connected with the people you trust.
              Start safer journeys, manage emergency
              contacts and create SOS alerts.
            </p>

            <div className="hero-buttons">
              <a className="primary-button" href="/register">
                Get Started <ArrowRight size={20} />
              </a>

              <a className="secondary-button" href="#features">
                Explore Features
              </a>
            </div>

            <p className="demo-note">
              Academic prototype Â· Emergency notifications
              currently operate in demo mode.
            </p>
          </div>

          <div className="hero-visual">
            <div className="shield-circle">
              <ShieldCheck size={130} strokeWidth={1.4} />
            </div>

            <div className="floating-card card-one">
              <MapPin size={24} />
              <div>
                <strong>Safe Journey</strong>
                <small>Arrival monitoring</small>
              </div>
            </div>

            <div className="floating-card card-two">
              <Users size={24} />
              <div>
                <strong>Trusted Network</strong>
                <small>Stay connected</small>
              </div>
            </div>

            <div className="floating-card card-three">
              <Siren size={24} />
              <div>
                <strong>SOS Assistance</strong>
                <small>Emergency alerts</small>
              </div>
            </div>
          </div>
        </section>

        <section className="features" id="features">
          <span className="section-label">
            DESIGNED FOR YOUR SAFETY
          </span>

          <h2>Safety at Your Fingertips</h2>

          <p>Explore the features that make SafeHer different.</p>

          <div className="feature-grid">
            {features.map(({ icon: Icon, title, description }) => (
              <article className="feature-card" key={title}>
                <div className="feature-icon">
                  <Icon size={28} />
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="about" id="about">
          <ShieldCheck size={45} />
          <h2>Because Every Journey Matters</h2>
          <p>
            SafeHer combines Java Full Stack technology
            with proactive arrival monitoring to support
            personal safety and trusted communication.
          </p>
          <a className="primary-button" href="/register">
            Join SafeHer <ArrowRight size={20} />
          </a>
        </section>
      </main>

      <footer>
        <strong>SafeHer</strong>
        <p>Women's Safety Platform | Java Full Stack Project</p>
        <small>
          Academic prototype. Not a replacement for
          emergency services. In India, call 112 for
          emergency assistance.
        </small>
      </footer>
    </div>
  )
}

export default App
