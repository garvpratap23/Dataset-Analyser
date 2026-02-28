import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { BarChart3, LogOut, LayoutDashboard, Upload, Menu, X } from 'lucide-react'
import { useState } from 'react'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
    setMobileOpen(false)
  }

  return (
    <nav style={{
      position: 'sticky',
      top: 0,
      zIndex: 50,
      background: 'rgba(15, 23, 42, 0.85)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid rgba(51, 65, 85, 0.5)',
    }}>
      <div style={{
        maxWidth: 1280,
        margin: '0 auto',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 72,
      }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <BarChart3 size={22} color="white" />
          </div>
          <span style={{ fontSize: '1.3rem', fontWeight: 700, color: '#f1f5f9' }}>
            Data<span style={{ color: '#818cf8' }}>Insight</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {user ? (
            <>
              <Link to="/dashboard" className="btn-secondary btn-sm" style={{ textDecoration: 'none' }}>
                <LayoutDashboard size={16} /> Dashboard
              </Link>
              <Link to="/upload" className="btn-primary btn-sm" style={{ textDecoration: 'none' }}>
                <Upload size={16} /> Upload
              </Link>
              <button onClick={handleLogout} className="btn-secondary btn-sm" style={{ marginLeft: 4 }}>
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary btn-sm" style={{ textDecoration: 'none' }}>
                Login
              </Link>
              <Link to="/register" className="btn-primary btn-sm" style={{ textDecoration: 'none' }}>
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="mobile-nav-toggle"
          onClick={() => setMobileOpen(!mobileOpen)}
          style={{
            display: 'none', background: 'none', border: 'none',
            color: '#f1f5f9', cursor: 'pointer',
          }}
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Nav */}
      {mobileOpen && (
        <div style={{
          padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: 8,
          borderTop: '1px solid rgba(51, 65, 85, 0.5)',
        }}>
          {user ? (
            <>
              <Link to="/dashboard" className="btn-secondary btn-sm" onClick={() => setMobileOpen(false)} style={{ textDecoration: 'none', justifyContent: 'center' }}>
                <LayoutDashboard size={16} /> Dashboard
              </Link>
              <Link to="/upload" className="btn-primary btn-sm" onClick={() => setMobileOpen(false)} style={{ textDecoration: 'none', justifyContent: 'center' }}>
                <Upload size={16} /> Upload
              </Link>
              <button onClick={handleLogout} className="btn-danger" style={{ justifyContent: 'center' }}>
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary btn-sm" onClick={() => setMobileOpen(false)} style={{ textDecoration: 'none', justifyContent: 'center' }}>Login</Link>
              <Link to="/register" className="btn-primary btn-sm" onClick={() => setMobileOpen(false)} style={{ textDecoration: 'none', justifyContent: 'center' }}>Get Started</Link>
            </>
          )}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-nav-toggle { display: block !important; }
        }
      `}</style>
    </nav>
  )
}
