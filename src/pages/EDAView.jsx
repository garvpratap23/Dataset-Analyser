import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../services/api'
import {
  ArrowLeft, BarChart3, Hash, Type, AlertTriangle,
  Rows3, Columns3, TrendingUp, Activity
} from 'lucide-react'
import Chatbot from '../components/Chatbot'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, Cell, Legend,
  LineChart, Line, ComposedChart,
} from 'recharts'

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6']

function CorrelationHeatmap({ matrix, headers }) {
  if (!matrix || !headers || headers.length <= 1) {
    return (
      <div style={{ textAlign: 'center', padding: '40px 0', color: '#94a3b8' }}>
        <Hash size={40} style={{ marginBottom: 12, opacity: 0.5 }} />
        <p>Correlation matrix requires at least 2 numeric columns.</p>
      </div>
    )
  }
  const size = Math.min(48, Math.max(32, Math.floor(600 / headers.length)))

  const getColor = (val) => {
    if (val === null || val === undefined) return '#1e293b'
    const abs = Math.abs(val)
    if (val > 0) {
      const r = Math.round(99 + (255 - 99) * abs * 0.3)
      const g = Math.round(102 + (255 - 102) * (1 - abs) * 0.5)
      const b = Math.round(241)
      return `rgb(${r},${g},${b})`
    } else {
      const r = Math.round(239 * abs + 100 * (1 - abs))
      const g = Math.round(68 * abs + 100 * (1 - abs))
      const b = Math.round(68 * abs + 100 * (1 - abs))
      return `rgb(${r},${g},${b})`
    }
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <div style={{ display: 'inline-block' }}>
        {/* Header row */}
        <div style={{ display: 'flex', marginLeft: size * 3 }}>
          {headers.map((h, i) => (
            <div key={i} style={{
              width: size, textAlign: 'center', fontSize: '0.65rem',
              color: '#94a3b8', transform: 'rotate(-45deg)',
              transformOrigin: 'center', height: size * 1.5,
              display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
              overflow: 'hidden',
            }}>
              {h.length > 8 ? h.substring(0, 8) + '..' : h}
            </div>
          ))}
        </div>
        {/* Rows */}
        {headers.map((rowH, ri) => (
          <div key={ri} style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{
              width: size * 3, textAlign: 'right', paddingRight: 8,
              fontSize: '0.7rem', color: '#94a3b8',
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>
              {rowH}
            </div>
            {headers.map((colH, ci) => {
              const val = matrix[ri]?.[ci]
              return (
                <div
                  key={ci}
                  className="heatmap-cell"
                  title={`${rowH} × ${colH}: ${val?.toFixed(3) || 'N/A'}`}
                  style={{
                    width: size, height: size,
                    background: getColor(val),
                    borderRadius: 2,
                    margin: 1,
                    cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: size > 30 ? '0.55rem' : '0rem',
                    color: 'white',
                  }}
                >
                  {size > 30 && val !== null ? val?.toFixed(1) : ''}
                </div>
              )
            })}
          </div>
        ))}
        {/* Legend */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8, marginTop: 12,
          marginLeft: size * 3, fontSize: '0.7rem', color: '#94a3b8',
        }}>
          <span>-1</span>
          <div style={{
            width: 120, height: 10, borderRadius: 5,
            background: 'linear-gradient(90deg, #ef4444, #64748b, #6366f1)',
          }} />
          <span>+1</span>
        </div>
      </div>
    </div>
  )
}

function BoxPlotCard({ data, column }) {
  if (!data) return null
  const { min, q1, median, q3, max } = data
  const range = max - min || 1
  const toPercent = (v) => ((v - min) / range) * 100

  return (
    <div className="glass-card" style={{ padding: 20 }}>
      <h4 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: 16, color: '#818cf8' }}>{column}</h4>
      <div style={{ position: 'relative', height: 50, margin: '0 10px' }}>
        {/* Whiskers line */}
        <div style={{
          position: 'absolute', top: '50%', transform: 'translateY(-50%)',
          left: `${toPercent(min)}%`, right: `${100 - toPercent(max)}%`,
          height: 2, background: '#64748b',
        }} />
        {/* Box */}
        <div style={{
          position: 'absolute', top: '15%', height: '70%',
          left: `${toPercent(q1)}%`, width: `${Math.max(0.5, toPercent(q3) - toPercent(q1))}%`,
          background: 'rgba(99, 102, 241, 0.4)',
          border: '2px solid #6366f1',
          borderRadius: 4,
          boxShadow: '0 0 15px rgba(99, 102, 241, 0.2)',
        }} />
        {/* Median line */}
        <div style={{
          position: 'absolute', top: '10%', height: '80%',
          left: `${toPercent(median)}%`,
          width: 3, background: '#f59e0b',
          boxShadow: '0 0 10px rgba(245, 158, 11, 0.5)',
        }} />
        {/* Whisker Caps */}
        {[min, max].map((v, i) => (
          <div key={`cap-${i}`} style={{
            position: 'absolute', top: '30%', height: '40%',
            left: `${toPercent(v)}%`, width: 2, background: '#64748b',
          }} />
        ))}
        {/* Min/Max dots */}
        {[min, max].map((v, i) => (
          <div key={i} style={{
            position: 'absolute', top: '50%', transform: 'translate(-50%, -50%)',
            left: `${toPercent(v)}%`,
            width: 8, height: 8, borderRadius: '50%',
            background: '#818cf8', border: '2px solid #0f172a',
          }} />
        ))}
      </div>
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        fontSize: '0.7rem', color: '#94a3b8', marginTop: 8,
      }}>
        <span>Min: {min?.toFixed(2)}</span>
        <span>Q1: {q1?.toFixed(2)}</span>
        <span>Med: {median?.toFixed(2)}</span>
        <span>Q3: {q3?.toFixed(2)}</span>
        <span>Max: {max?.toFixed(2)}</span>
      </div>
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: '#1e293b', border: '1px solid #334155',
        padding: '10px 14px', borderRadius: 8, fontSize: '0.85rem',
      }}>
        <p style={{ fontWeight: 600, marginBottom: 4 }}>{label}</p>
        <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: 8 }}>
          Range: {payload[0]?.payload?.binRange || label}
        </p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color || '#818cf8', fontWeight: 500 }}>
            {p.name}: {typeof p.value === 'number' ? p.value.toLocaleString() : p.value}
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function EDAView() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [eda, setEda] = useState(null)
  const [loading, setLoading] = useState(true)
  const [scatterX, setScatterX] = useState('')
  const [scatterY, setScatterY] = useState('')
  const [activeSection, setActiveSection] = useState('overview')
  const [predicting, setPredicting] = useState(false)
  const [predictionResult, setPredictionResult] = useState(null)
  const [predictionError, setPredictionError] = useState('')

  useEffect(() => {
    fetchEDA()
  }, [id])

  const fetchEDA = async () => {
    try {
      const res = await api.get(`/api/eda/${id}`)
      setEda(res.data)
      if (res.data.numericColumns?.length >= 2) {
        setScatterX(res.data.numericColumns[0])
        setScatterY(res.data.numericColumns[1])
      } else if (res.data.numericColumns?.length === 1) {
        setScatterX(res.data.numericColumns[0])
        setScatterY(res.data.numericColumns[0])
      }
    } catch (err) {
      console.error('Failed to fetch EDA:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleRunPrediction = async () => {
    if (!scatterX || !scatterY) return
    if (scatterX === scatterY) {
      setPredictionError('Please select two different numeric columns for X and Y.')
      setPredictionResult(null)
      return
    }
    setPredicting(true)
    setPredictionError('')
    setPredictionResult(null)
    try {
      const res = await api.post(`/api/eda/predict/${id}`, { xColumn: scatterX, yColumn: scatterY })
      setPredictionResult(res.data)
    } catch (err) {
      console.error('Prediction failed:', err)
      setPredictionError(err.response?.data?.message || 'Failed to compute prediction. Ensure columns contain enough numeric data.')
    } finally {
      setPredicting(false)
    }
  }

  if (loading) {
    return (
      <div className="page-container" style={{ display: 'flex', justifyContent: 'center', paddingTop: 120 }}>
        <div className="spinner" />
      </div>
    )
  }

  if (!eda) {
    return (
      <div className="page-container" style={{ textAlign: 'center', paddingTop: 100 }}>
        <h2>EDA not found</h2>
        <p style={{ color: '#94a3b8', margin: '12px 0 24px' }}>
          Generate EDA from the dataset view first.
        </p>
        <Link to={`/dataset/${id}`} className="btn-primary" style={{ textDecoration: 'none' }}>
          Go to Dataset
        </Link>
      </div>
    )
  }

  const sections = [
    { key: 'overview', label: 'Overview', icon: <Rows3 size={14} /> },
    { key: 'stats', label: 'Statistics', icon: <TrendingUp size={14} /> },
    { key: 'histograms', label: 'Histograms', icon: <BarChart3 size={14} /> },
    { key: 'boxplots', label: 'Box Plots', icon: <Activity size={14} /> },
    { key: 'categorical', label: 'Categories', icon: <Type size={14} /> },
    { key: 'correlation', label: 'Correlation', icon: <Hash size={14} /> },
    { key: 'scatter', label: 'Scatter', icon: <AlertTriangle size={14} /> },
    { key: 'predictive', label: 'Predictive', icon: <TrendingUp size={14} /> },
  ]

  return (
    <div className="page-container">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
        <button onClick={() => navigate(`/dataset/${id}`)} className="btn-secondary btn-sm">
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>
            <BarChart3 size={22} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 8 }} />
            Exploratory Data Analysis
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginTop: 4 }}>{eda.datasetName}</p>
        </div>
      </div>

      {/* Section Tabs */}
      <div style={{
        display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 32,
      }}>
        {sections.map(s => (
          <button
            key={s.key}
            onClick={() => setActiveSection(s.key)}
            className={`tab-btn ${activeSection === s.key ? 'active' : ''}`}
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          >
            {s.icon} {s.label}
          </button>
        ))}
      </div>

      {/* ---- OVERVIEW ---- */}
      {activeSection === 'overview' && eda.overview && (
        <div className="animate-fade-in">
          <h2 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: 20 }}>Dataset Overview</h2>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 16, marginBottom: 32,
          }}>
            <div className="stat-card" style={{ padding: 20 }}>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Rows</p>
              <p style={{ fontSize: '1.6rem', fontWeight: 700 }}>{eda.overview.rowCount?.toLocaleString()}</p>
            </div>
            <div className="stat-card" style={{ padding: 20 }}>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Columns</p>
              <p style={{ fontSize: '1.6rem', fontWeight: 700 }}>{eda.overview.columnCount}</p>
            </div>
            <div className="stat-card" style={{ padding: 20 }}>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Numeric Cols</p>
              <p style={{ fontSize: '1.6rem', fontWeight: 700 }}>{eda.numericColumns?.length || 0}</p>
            </div>
            <div className="stat-card" style={{ padding: 20 }}>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Categorical Cols</p>
              <p style={{ fontSize: '1.6rem', fontWeight: 700 }}>{eda.categoricalColumns?.length || 0}</p>
            </div>
          </div>

          {/* Column Types Table */}
          {eda.overview.columnTypes && (
            <div className="glass-card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16 }}>Column Details</h3>
              <div className="data-table-container" style={{ maxHeight: 400 }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Column</th>
                      <th>Type</th>
                      <th>Missing</th>
                      <th>Unique</th>
                    </tr>
                  </thead>
                  <tbody>
                    {eda.overview.columnTypes.map((col, i) => (
                      <tr key={i}>
                        <td style={{ fontWeight: 500 }}>{col.name}</td>
                        <td>
                          <span style={{
                            padding: '2px 8px', borderRadius: 6, fontSize: '0.75rem',
                            background: col.type === 'numeric' ? 'rgba(99,102,241,0.15)' : 'rgba(6,182,212,0.15)',
                            color: col.type === 'numeric' ? '#818cf8' : '#06b6d4',
                          }}>
                            {col.type}
                          </span>
                        </td>
                        <td style={{ color: col.missing > 0 ? '#f59e0b' : '#10b981' }}>
                          {col.missing}
                        </td>
                        <td>{col.unique}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ---- STATISTICS ---- */}
      {activeSection === 'stats' && eda.statistics && (
        <div className="animate-fade-in">
          <h2 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: 20 }}>Statistical Summary</h2>
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Column</th>
                  <th>Mean</th>
                  <th>Median</th>
                  <th>Std Dev</th>
                  <th>Min</th>
                  <th>Max</th>
                  <th>Variance</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(eda.statistics).map(([col, stats]) => (
                  <tr key={col}>
                    <td style={{ fontWeight: 500, color: '#818cf8' }}>{col}</td>
                    <td>{stats.mean?.toFixed(3)}</td>
                    <td>{stats.median?.toFixed(3)}</td>
                    <td>{stats.stdDev?.toFixed(3)}</td>
                    <td>{stats.min?.toFixed(3)}</td>
                    <td>{stats.max?.toFixed(3)}</td>
                    <td>{stats.variance?.toFixed(3)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ---- HISTOGRAMS ---- */}
      {activeSection === 'histograms' && eda.histograms && (
        <div className="animate-fade-in">
          <h2 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: 20 }}>Histograms</h2>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
            gap: 20,
          }}>
            {Object.entries(eda.histograms).map(([col, bins]) => (
              <div key={col} className="glass-card" style={{ padding: 24 }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: 16, color: '#818cf8' }}>{col}</h4>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={bins}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="label" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ---- BOX PLOTS ---- */}
      {activeSection === 'boxplots' && eda.boxPlots && (
        <div className="animate-fade-in">
          <h2 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: 20 }}>Box Plots</h2>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
            gap: 20,
          }}>
            {Object.entries(eda.boxPlots).map(([col, data]) => (
              <BoxPlotCard key={col} column={col} data={data} />
            ))}
          </div>
        </div>
      )}

      {/* ---- CATEGORICAL ---- */}
      {activeSection === 'categorical' && eda.frequencies && (
        <div className="animate-fade-in">
          <h2 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: 20 }}>Categorical Frequencies</h2>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
            gap: 20,
          }}>
            {Object.entries(eda.frequencies).map(([col, freqs]) => (
              <div key={col} className="glass-card" style={{ padding: 24 }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: 16, color: '#06b6d4' }}>{col}</h4>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={freqs.slice(0, 15)} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis type="number" stroke="#64748b" fontSize={11} />
                    <YAxis dataKey="value" type="category" width={100} stroke="#64748b" fontSize={11} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="count" fill="#06b6d4" radius={[0, 4, 4, 0]}>
                      {freqs.slice(0, 15).map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeSection === 'correlation' && (
        <div className="animate-fade-in">
          <h2 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: 20 }}>Correlation Matrix</h2>
          <div className="glass-card" style={{ padding: 24 }}>
            <CorrelationHeatmap
              matrix={eda.correlationMatrix}
              headers={eda.numericColumns || []}
            />
          </div>
        </div>
      )}

      {activeSection === 'scatter' && (
        <div className="animate-fade-in">
          <h2 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: 20 }}>Scatter Plot</h2>
          <div className="glass-card" style={{ padding: 24 }}>
            {(!eda.numericColumns || eda.numericColumns.length < 2) ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: '#94a3b8' }}>
                <AlertTriangle size={40} style={{ marginBottom: 12, opacity: 0.5 }} />
                <p>Scatter plot requires at least 2 numeric columns.</p>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: 4 }}>X Axis</label>
                    <select
                      value={scatterX}
                      onChange={(e) => setScatterX(e.target.value)}
                      className="input-field"
                      style={{ width: 'auto', padding: '8px 12px', fontSize: '0.85rem' }}
                    >
                      {eda.numericColumns.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: 4 }}>Y Axis</label>
                    <select
                      value={scatterY}
                      onChange={(e) => setScatterY(e.target.value)}
                      className="input-field"
                      style={{ width: 'auto', padding: '8px 12px', fontSize: '0.85rem' }}
                    >
                      {eda.numericColumns.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                {eda.scatterData && (
                  <ResponsiveContainer width="100%" height={400}>
                    <ScatterChart>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey={scatterX} name={scatterX} stroke="#64748b" fontSize={11} />
                      <YAxis dataKey={scatterY} name={scatterY} stroke="#64748b" fontSize={11} />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (active && payload?.length) {
                            return (
                              <div style={{
                                background: '#1e293b', border: '1px solid #334155',
                                padding: '10px 14px', borderRadius: 8, fontSize: '0.85rem',
                              }}>
                                <p style={{ fontWeight: 600, color: '#818cf8', marginBottom: 4 }}>Data Point</p>
                                <p>{scatterX}: {payload[0]?.value?.toLocaleString()}</p>
                                <p>{scatterY}: {payload[1]?.value?.toLocaleString()}</p>
                              </div>
                            )
                          }
                          return null
                        }}
                      />
                      <Scatter data={eda.scatterData} fill="#818cf8">
                        {eda.scatterData.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} opacity={0.6} />
                        ))}
                      </Scatter>
                    </ScatterChart>
                  </ResponsiveContainer>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* ---- PREDICTIVE ---- */}
      {activeSection === 'predictive' && (
        <div className="animate-fade-in">
          <h2 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: 20 }}>Predictive Analytics (Linear Regression)</h2>

          {(!eda.numericColumns || eda.numericColumns.length < 2) ? (
            <div className="glass-card" style={{ padding: 40, textAlign: 'center' }}>
              <AlertTriangle size={48} style={{ margin: '0 auto 16px', color: '#f59e0b', opacity: 0.7 }} />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 8 }}>Not Enough Numeric Columns</h3>
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', maxWidth: 500, margin: '0 auto' }}>
                Predictive Analytics requires at least <strong>2 numeric columns</strong> to perform linear regression.
                This dataset only has {eda.numericColumns?.length || 0} numeric column(s).
                Please upload a dataset with more numeric data (e.g., Sales, Revenue, Temperature, etc.).
              </p>
            </div>
          ) : (
            <>
              <div className="glass-card" style={{ padding: 24, marginBottom: 24 }}>
                <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: 4 }}>Independent Variable (X)</label>
                    <select
                      value={scatterX}
                      onChange={(e) => setScatterX(e.target.value)}
                      className="input-field"
                      style={{ width: '200px', padding: '10px 14px', fontSize: '0.85rem' }}
                    >
                      {eda.numericColumns.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: 4 }}>Dependent Variable (Y)</label>
                    <select
                      value={scatterY}
                      onChange={(e) => setScatterY(e.target.value)}
                      className="input-field"
                      style={{ width: '200px', padding: '10px 14px', fontSize: '0.85rem' }}
                    >
                      {eda.numericColumns.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <button
                    onClick={handleRunPrediction}
                    className="btn-primary"
                    disabled={predicting || !scatterX || !scatterY}
                    style={{ height: '42px', padding: '0 24px' }}
                  >
                    {predicting ? 'Computing...' : 'Run Prediction'}
                  </button>
                </div>
              </div>

              {predictionError && (
                <div className="glass-card" style={{ padding: 16, border: '1px solid #ef4444', background: 'rgba(239, 68, 68, 0.1)', color: '#fca5a5', marginBottom: 24, borderRadius: 12 }}>
                  <p className="flex items-center gap-2">
                    <AlertTriangle size={18} />
                    {predictionError}
                  </p>
                </div>
              )}

              {predictionResult && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                  <div style={{ gridColumn: 'span 2' }} className="glass-card p-6">
                    <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16 }}>Regression Analysis</h3>
                    <ResponsiveContainer width="100%" height={400}>
                      <ComposedChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis type="number" dataKey="x" name={scatterX} stroke="#64748b" fontSize={11} label={{ value: scatterX, position: 'bottom', offset: 0, fill: '#64748b', fontSize: 10 }} />
                        <YAxis type="number" dataKey="y" name={scatterY} stroke="#64748b" fontSize={11} label={{ value: scatterY, angle: -90, position: 'left', fill: '#64748b', fontSize: 10 }} />
                        <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                        <Legend verticalAlign="top" height={36} />
                        <Scatter name="Data Points" data={eda.scatterData.map(d => ({ x: d[scatterX], y: d[scatterY] }))} fill="#818cf8" opacity={0.4} />
                        <Line
                          name="Trend Line"
                          data={predictionResult.trendLine}
                          type="monotone"
                          dataKey="y"
                          stroke="#f59e0b"
                          strokeWidth={3}
                          dot={false}
                          activeDot={false}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div className="glass-card p-5">
                      <h4 style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: 12 }}>Regression Equation</h4>
                      <p style={{ fontSize: '1.2rem', fontWeight: 700, color: '#f59e0b' }}>
                        y = {predictionResult.m.toFixed(4)}x {predictionResult.b >= 0 ? '+' : ''} {predictionResult.b.toFixed(4)}
                      </p>
                    </div>
                    <div className="glass-card p-5">
                      <h4 style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: 12 }}>R-Squared (R²)</h4>
                      <p style={{ fontSize: '1.5rem', fontWeight: 700, color: '#10b981' }}>
                        {(predictionResult.rSquared * 100).toFixed(2)}%
                      </p>
                      <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 4 }}>
                        Represents the proportion of variance for the dependent variable that's explained by the independent variable.
                      </p>
                    </div>
                    <div className="glass-card p-5">
                      <h4 style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: 12 }}>Interpretation</h4>
                      <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: '1.6' }}>
                        {predictionResult.rSquared > 0.7
                          ? 'There is a strong linear relationship between these variables.'
                          : predictionResult.rSquared > 0.4
                            ? 'There is a moderate relationship between these variables.'
                            : 'There is a weak or no linear relationship between these variables.'}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      <Chatbot
        context={{
          datasetName: eda.datasetName,
          rowCount: eda.overview?.rowCount,
          columnCount: eda.overview?.columnCount,
          headers: eda.numericColumns?.concat(eda.categoricalColumns || []),
          status: 'analyzed'
        }}
      />
    </div>
  )
}
