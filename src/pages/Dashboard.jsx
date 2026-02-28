import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import {
  Upload, FileSpreadsheet, Rows3, Trash2, Eye,
  BarChart3, TrendingUp, Database
} from 'lucide-react'

export default function Dashboard() {
  const { user } = useAuth()
  const [datasets, setDatasets] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDatasets()
  }, [])

  const fetchDatasets = async () => {
    try {
      const res = await api.get('/api/dataset/history')
      setDatasets(res.data)
    } catch (err) {
      console.error('Failed to fetch datasets:', err)
    } finally {
      setLoading(false)
    }
  }

  const deleteDataset = async (id) => {
    if (!window.confirm('Delete this dataset? This cannot be undone.')) return
    try {
      await api.delete(`/api/dataset/${id}`)
      setDatasets(datasets.filter(d => d._id !== id))
    } catch (err) {
      console.error('Failed to delete:', err)
    }
  }

  const totalRows = datasets.reduce((sum, d) => sum + (d.rowCount || 0), 0)

  const stats = [
    {
      icon: <Database size={24} />,
      label: 'Total Datasets',
      value: datasets.length,
      color: '#6366f1',
    },
    {
      icon: <Rows3 size={24} />,
      label: 'Total Rows',
      value: totalRows.toLocaleString(),
      color: '#8b5cf6',
    },
    {
      icon: <TrendingUp size={24} />,
      label: 'Analyzed',
      value: datasets.filter(d => d.status === 'analyzed').length,
      color: '#10b981',
    },
  ]

  return (
    <div className="page-container">
      {/* Header */}
      <div className="animate-fade-in-up" style={{ marginBottom: 36 }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: 8 }}>
          Welcome back, <span className="gradient-text">{user?.name || 'User'}</span>
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '1rem' }}>
          Manage your datasets and view analysis results.
        </p>
      </div>

      {/* Stats */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: 20, marginBottom: 40,
      }}>
        {stats.map((s, i) => (
          <div key={i} className="stat-card animate-fade-in-up" style={{ animationDelay: `${0.1 * i}s`, opacity: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: `${s.color}15`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: s.color,
              }}>
                {s.icon}
              </div>
              <div>
                <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: 2 }}>{s.label}</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 700 }}>{s.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Action Bar */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 24, flexWrap: 'wrap', gap: 12,
      }}>
        <h2 style={{ fontSize: '1.3rem', fontWeight: 600 }}>
          <FileSpreadsheet size={20} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 8 }} />
          Your Datasets
        </h2>
        <Link to="/upload" className="btn-primary btn-sm" style={{ textDecoration: 'none' }}>
          <Upload size={16} /> Upload New
        </Link>
      </div>

      {/* Dataset List */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
          <div className="spinner" />
        </div>
      ) : datasets.length === 0 ? (
        <div className="glass-card" style={{
          padding: '60px 40px', textAlign: 'center',
        }}>
          <FileSpreadsheet size={48} style={{ color: '#64748b', marginBottom: 16 }} />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: 8 }}>No datasets yet</h3>
          <p style={{ color: '#94a3b8', marginBottom: 24 }}>
            Upload your first CSV or Excel file to get started.
          </p>
          <Link to="/upload" className="btn-primary" style={{ textDecoration: 'none' }}>
            <Upload size={18} /> Upload Dataset
          </Link>
        </div>
      ) : (
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Rows</th>
                <th>Columns</th>
                <th>Status</th>
                <th>Uploaded</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {datasets.map((d) => (
                <tr key={d._id}>
                  <td style={{ fontWeight: 500 }}>{d.datasetName}</td>
                  <td>{d.rowCount?.toLocaleString() || '—'}</td>
                  <td>{d.columnCount || '—'}</td>
                  <td>
                    <span className={`badge ${d.status === 'analyzed' ? 'badge-success' :
                        d.status === 'cleaned' ? 'badge-warning' :
                          'badge-processing'
                      }`}>
                      {d.status || 'uploaded'}
                    </span>
                  </td>
                  <td style={{ color: '#94a3b8' }}>
                    {new Date(d.uploadDate).toLocaleDateString()}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Link
                        to={`/dataset/${d._id}`}
                        className="btn-secondary btn-sm"
                        style={{ textDecoration: 'none', padding: '6px 12px' }}
                      >
                        <Eye size={14} />
                      </Link>
                      {d.status === 'analyzed' && (
                        <Link
                          to={`/eda/${d._id}`}
                          className="btn-primary btn-sm"
                          style={{ textDecoration: 'none', padding: '6px 12px' }}
                        >
                          <BarChart3 size={14} />
                        </Link>
                      )}
                      <button
                        onClick={() => deleteDataset(d._id)}
                        className="btn-danger"
                        style={{ padding: '6px 12px' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
