import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  Upload, Sparkles, BarChart3, Download, ArrowRight,
  Zap, Shield, Clock, Database
} from 'lucide-react'

export default function Landing() {
  const { user } = useAuth()

  const features = [
    {
      icon: <Upload size={28} />,
      title: 'Upload Datasets',
      desc: 'Drag & drop your CSV or Excel files. Support for datasets up to 20MB with instant parsing.',
      color: '#6366f1',
    },
    {
      icon: <Sparkles size={28} />,
      title: 'Auto-Clean Data',
      desc: 'Remove duplicates, handle missing values, detect outliers — all automatic with before/after comparison.',
      color: '#8b5cf6',
    },
    {
      icon: <BarChart3 size={28} />,
      title: 'Visual Analytics',
      desc: 'Histograms, box plots, scatter plots, correlation heatmaps — beautiful interactive charts instantly.',
      color: '#06b6d4',
    },
    {
      icon: <Download size={28} />,
      title: 'Download Results',
      desc: 'Export your cleaned dataset as CSV or Excel. No data loss, no hassle.',
      color: '#10b981',
    },
  ]

  const stats = [
    { icon: <Zap size={20} />, label: 'Processing Speed', value: '< 10s' },
    { icon: <Shield size={20} />, label: 'Max File Size', value: '20MB' },
    { icon: <Clock size={20} />, label: 'Real-time EDA', value: 'Instant' },
    { icon: <Database size={20} />, label: 'Formats', value: 'CSV & XLSX' },
  ]

  return (
    <div style={{ overflow: 'hidden' }}>
      {/* Hero Section */}
      <section style={{
        position: 'relative',
        minHeight: 'calc(100vh - 72px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '80px 24px',
      }}>
        {/* Background gradient orbs */}
        <div style={{
          position: 'absolute', top: '-20%', left: '-10%',
          width: 600, height: 600, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99,102,241,0.15), transparent 70%)',
          filter: 'blur(60px)', pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', bottom: '-10%', right: '-5%',
          width: 500, height: 500, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(139,92,246,0.12), transparent 70%)',
          filter: 'blur(60px)', pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', top: '30%', right: '20%',
          width: 300, height: 300, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(6,182,212,0.1), transparent 70%)',
          filter: 'blur(50px)', pointerEvents: 'none',
        }} />

        <div style={{ maxWidth: 800, textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <div className="animate-fade-in-up" style={{ animationDelay: '0.1s', opacity: 0 }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '8px 20px', borderRadius: 50,
              background: 'rgba(99, 102, 241, 0.1)',
              border: '1px solid rgba(99, 102, 241, 0.3)',
              color: '#818cf8', fontSize: '0.85rem', fontWeight: 500,
              marginBottom: 28,
            }}>
              <Sparkles size={14} /> No-Code Data Analysis Platform
            </span>
          </div>

          <h1 className="animate-fade-in-up" style={{
            fontSize: 'clamp(2.5rem, 6vw, 4.2rem)',
            fontWeight: 800, lineHeight: 1.1,
            marginBottom: 24, animationDelay: '0.2s', opacity: 0,
          }}>
            Upload. Clean.{' '}
            <span className="gradient-text">Analyze.</span>
            <br />Visualize.
          </h1>

          <p className="animate-fade-in-up" style={{
            fontSize: '1.2rem', color: '#94a3b8',
            maxWidth: 560, margin: '0 auto 40px',
            lineHeight: 1.7, animationDelay: '0.3s', opacity: 0,
          }}>
            Transform raw datasets into actionable insights — without writing a single line of code.
            Powered by automated cleaning & real-time EDA.
          </p>

          <div className="animate-fade-in-up" style={{
            display: 'flex', gap: 16, justifyContent: 'center',
            flexWrap: 'wrap', animationDelay: '0.4s', opacity: 0,
          }}>
            <Link
              to={user ? '/upload' : '/register'}
              className="btn-primary"
              style={{ fontSize: '1.05rem', padding: '14px 32px' }}
            >
              Get Started Free <ArrowRight size={18} />
            </Link>
            <Link
              to={user ? '/dashboard' : '/login'}
              className="btn-secondary"
              style={{ fontSize: '1.05rem', padding: '14px 32px' }}
            >
              {user ? 'Go to Dashboard' : 'Sign In'}
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section style={{
        padding: '40px 24px',
        background: 'rgba(30, 41, 59, 0.4)',
        borderTop: '1px solid rgba(51, 65, 85, 0.5)',
        borderBottom: '1px solid rgba(51, 65, 85, 0.5)',
      }}>
        <div style={{
          maxWidth: 900, margin: '0 auto',
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 24,
        }}>
          {stats.map((s, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 14,
              justifyContent: 'center',
            }}>
              <div style={{ color: '#818cf8' }}>{s.icon}</div>
              <div>
                <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#f1f5f9' }}>{s.value}</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section style={{ padding: '100px 24px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <h2 style={{ fontSize: '2.2rem', fontWeight: 700, marginBottom: 16 }}>
              Everything You Need to{' '}
              <span className="gradient-text">Analyze Data</span>
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '1.05rem', maxWidth: 500, margin: '0 auto' }}>
              From upload to download — a complete pipeline for dataset analysis, built for simplicity.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 24,
          }}>
            {features.map((f, i) => (
              <div key={i} className="glass-card" style={{
                padding: 32, cursor: 'default',
                animation: `fadeInUp 0.6s ease forwards`,
                animationDelay: `${0.1 * i}s`,
                opacity: 0,
              }}>
                <div style={{
                  width: 56, height: 56, borderRadius: 14,
                  background: `${f.color}20`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: f.color, marginBottom: 20,
                }}>
                  {f.icon}
                </div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: 10 }}>{f.title}</h3>
                <p style={{ color: '#94a3b8', lineHeight: 1.6, fontSize: '0.92rem' }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{
        padding: '80px 24px',
        background: 'linear-gradient(135deg, rgba(99,102,241,0.08), rgba(139,92,246,0.08))',
        borderTop: '1px solid rgba(99, 102, 241, 0.15)',
        textAlign: 'center',
      }}>
        <h2 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: 16 }}>
          Ready to Simplify Your Data Analysis?
        </h2>
        <p style={{ color: '#94a3b8', marginBottom: 32, fontSize: '1.05rem' }}>
          Join DataInsight and turn raw data into insights in seconds.
        </p>
        <Link
          to={user ? '/upload' : '/register'}
          className="btn-primary"
          style={{ fontSize: '1.1rem', padding: '16px 40px' }}
        >
          Start Analyzing <ArrowRight size={18} />
        </Link>
      </section>

      {/* Footer */}
      <footer style={{
        padding: '32px 24px',
        borderTop: '1px solid rgba(51, 65, 85, 0.5)',
        textAlign: 'center',
        color: '#64748b',
        fontSize: '0.85rem',
      }}>
        <p>© {new Date().getFullYear()} DataInsight. Built with ❤️ using the MERN Stack.</p>
      </footer>
    </div>
  )
}
