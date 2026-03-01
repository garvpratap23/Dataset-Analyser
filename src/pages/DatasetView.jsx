import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../services/api'
import {
  FileSpreadsheet, Download, BarChart3, Sparkles, ArrowLeft,
  CheckCircle, AlertTriangle, Rows3, Columns3, Hash, Type
} from 'lucide-react'
import Chatbot from '../components/Chatbot'

export default function DatasetView() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [dataset, setDataset] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('original')
  const [cleaning, setCleaning] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [downloadFormat, setDownloadFormat] = useState('csv')

  useEffect(() => {
    fetchDataset()
  }, [id])

  const fetchDataset = async () => {
    try {
      const res = await api.get(`/api/dataset/${id}`)
      setDataset(res.data)
    } catch (err) {
      console.error('Failed to fetch dataset:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleClean = async () => {
    setCleaning(true)
    try {
      const res = await api.post(`/api/dataset/${id}/clean`)
      setDataset(res.data)
      setActiveTab('cleaned')
    } catch (err) {
      console.error('Clean failed:', err)
    } finally {
      setCleaning(false)
    }
  }

  const handleGenerateEDA = async () => {
    setGenerating(true)
    try {
      await api.post(`/api/eda/generate/${id}`)
      navigate(`/eda/${id}`)
    } catch (err) {
      console.error('EDA generation failed:', err)
    } finally {
      setGenerating(false)
    }
  }

  const handleDownload = async () => {
    try {
      const res = await api.get(`/api/dataset/${id}/download?format=${downloadFormat}`, {
        responseType: 'blob',
      })
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const a = document.createElement('a')
      a.href = url
      a.download = `${dataset.datasetName}_cleaned.${downloadFormat}`
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Download failed:', err)
    }
  }

  if (loading) {
    return (
      <div className="page-container" style={{ display: 'flex', justifyContent: 'center', paddingTop: 120 }}>
        <div className="spinner" />
      </div>
    )
  }

  if (!dataset) {
    return (
      <div className="page-container" style={{ textAlign: 'center', paddingTop: 100 }}>
        <h2>Dataset not found</h2>
        <Link to="/dashboard" className="btn-primary" style={{ marginTop: 20, textDecoration: 'none' }}>
          Back to Dashboard
        </Link>
      </div>
    )
  }

  const currentData = activeTab === 'cleaned' && dataset.cleanedData
    ? dataset.cleanedData
    : dataset.originalData
  const currentHeaders = activeTab === 'cleaned' && dataset.cleanedHeaders
    ? dataset.cleanedHeaders
    : dataset.columns?.map(c => c.name) || []

  return (
    <div className="page-container">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
        <button onClick={() => navigate('/dashboard')} className="btn-secondary btn-sm">
          <ArrowLeft size={16} />
        </button>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>
          <FileSpreadsheet size={22} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 8 }} />
          {dataset.datasetName}
        </h1>
      </div>

      {/* Meta Cards */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: 12, marginBottom: 28, marginTop: 20,
      }}>
        <div className="stat-card" style={{ padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#818cf8' }}>
            <Rows3 size={16} />
            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Rows</span>
          </div>
          <p style={{ fontSize: '1.3rem', fontWeight: 700, marginTop: 4 }}>{dataset.rowCount?.toLocaleString()}</p>
        </div>
        <div className="stat-card" style={{ padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#8b5cf6' }}>
            <Columns3 size={16} />
            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Columns</span>
          </div>
          <p style={{ fontSize: '1.3rem', fontWeight: 700, marginTop: 4 }}>{dataset.columnCount}</p>
        </div>
        <div className="stat-card" style={{ padding: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#10b981' }}>
            <CheckCircle size={16} />
            <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Status</span>
          </div>
          <p style={{ fontSize: '1rem', fontWeight: 600, marginTop: 4, textTransform: 'capitalize' }}>{dataset.status}</p>
        </div>
      </div>

      {/* Action Bar */}
      <div style={{
        display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 24,
      }}>
        {(!dataset.cleanedData) && (
          <button onClick={handleClean} className="btn-primary btn-sm" disabled={cleaning}>
            {cleaning ? <><div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Cleaning...</> : <><Sparkles size={16} /> Auto-Clean Data</>}
          </button>
        )}
        {dataset.cleanedData && (
          <>
            <button onClick={handleGenerateEDA} className="btn-primary btn-sm" disabled={generating}>
              {generating ? <><div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Generating...</> : <><BarChart3 size={16} /> Generate EDA</>}
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <select
                value={downloadFormat}
                onChange={(e) => setDownloadFormat(e.target.value)}
                className="input-field"
                style={{ width: 'auto', padding: '8px 12px', fontSize: '0.85rem' }}
              >
                <option value="csv">CSV</option>
                <option value="xlsx">Excel</option>
              </select>
              <button onClick={handleDownload} className="btn-secondary btn-sm">
                <Download size={16} /> Download
              </button>
            </div>
          </>
        )}
        {dataset.status === 'analyzed' && (
          <Link to={`/eda/${id}`} className="btn-secondary btn-sm" style={{ textDecoration: 'none' }}>
            <BarChart3 size={16} /> View EDA
          </Link>
        )}
      </div>

      {/* Cleaning Summary */}
      {dataset.cleaningSummary && activeTab === 'cleaned' && (
        <div className="glass-card" style={{ padding: 20, marginBottom: 24 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={16} style={{ color: '#818cf8' }} /> Cleaning Summary
          </h3>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 12,
          }}>
            {dataset.cleaningSummary.duplicatesRemoved > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem' }}>
                <CheckCircle size={14} style={{ color: '#10b981' }} />
                <span>{dataset.cleaningSummary.duplicatesRemoved} duplicates removed</span>
              </div>
            )}
            {dataset.cleaningSummary.emptyColumnsRemoved > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem' }}>
                <CheckCircle size={14} style={{ color: '#10b981' }} />
                <span>{dataset.cleaningSummary.emptyColumnsRemoved} empty columns removed</span>
              </div>
            )}
            {dataset.cleaningSummary.missingValuesFilled > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem' }}>
                <CheckCircle size={14} style={{ color: '#10b981' }} />
                <span>{dataset.cleaningSummary.missingValuesFilled} missing values filled</span>
              </div>
            )}
            {dataset.cleaningSummary.outliersDetected > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem' }}>
                <AlertTriangle size={14} style={{ color: '#f59e0b' }} />
                <span>{dataset.cleaningSummary.outliersDetected} outliers detected</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="tabs" style={{ marginBottom: 20, width: 'fit-content' }}>
        <button
          className={`tab-btn ${activeTab === 'original' ? 'active' : ''}`}
          onClick={() => setActiveTab('original')}
        >
          Original Data
        </button>
        <button
          className={`tab-btn ${activeTab === 'cleaned' ? 'active' : ''}`}
          onClick={() => setActiveTab('cleaned')}
          disabled={!dataset.cleanedData}
        >
          Cleaned Data
        </button>
      </div>

      {/* Data Table */}
      {currentData && currentData.length > 0 ? (
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ color: '#64748b', fontSize: '0.75rem' }}>#</th>
                {currentHeaders.map((h, i) => (
                  <th key={i}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {currentData.slice(0, 200).map((row, ri) => (
                <tr key={ri}>
                  <td style={{ color: '#64748b', fontSize: '0.8rem' }}>{ri + 1}</td>
                  {currentHeaders.map((h, ci) => (
                    <td key={ci}>
                      {row[h] !== null && row[h] !== undefined ? String(row[h]) : <span style={{ color: '#64748b', fontStyle: 'italic' }}>null</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {currentData.length > 200 && (
            <div style={{
              padding: '12px 16px', textAlign: 'center',
              color: '#94a3b8', fontSize: '0.85rem',
              borderTop: '1px solid var(--color-border)',
            }}>
              Showing first 200 of {currentData.length.toLocaleString()} rows
            </div>
          )}
        </div>
      ) : (
        <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>
          <p style={{ color: '#94a3b8' }}>
            {activeTab === 'cleaned' ? 'Run Auto-Clean to generate cleaned data' : 'No data available'}
          </p>
        </div>
      )}

      <Chatbot
        context={{
          datasetName: dataset.datasetName,
          rowCount: dataset.rowCount,
          columnCount: dataset.columnCount,
          headers: currentHeaders,
          status: dataset.status,
          cleaningSummary: dataset.cleaningSummary
        }}
      />
    </div>
  )
}
