import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import api from '../services/api'
import { Upload as UploadIcon, FileSpreadsheet, X, CheckCircle, AlertCircle, CloudUpload } from 'lucide-react'

export default function Upload() {
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const navigate = useNavigate()

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    setError('')
    if (rejectedFiles.length > 0) {
      setError('Invalid file. Only CSV and Excel files under 20MB are accepted.')
      return
    }
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0])
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
    },
    maxSize: 20 * 1024 * 1024,
    multiple: false,
  })

  const handleUpload = async () => {
    if (!file) return
    setUploading(true)
    setError('')
    setProgress(0)

    const formData = new FormData()
    formData.append('dataset', file)

    try {
      const res = await api.post('/api/dataset/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          const pct = Math.round((e.loaded * 100) / e.total)
          setProgress(pct)
        },
      })
      setSuccess(true)
      setTimeout(() => {
        navigate(`/dataset/${res.data._id}`)
      }, 1500)
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  const removeFile = () => {
    setFile(null)
    setError('')
    setProgress(0)
  }

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
  }

  return (
    <div className="page-container" style={{ maxWidth: 680, margin: '0 auto' }}>
      <div className="animate-fade-in-up" style={{ marginBottom: 36 }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: 8 }}>
          <UploadIcon size={24} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 10 }} />
          Bring Your Data to Life
        </h1>
        <p style={{ color: '#94a3b8' }}>
          Drop a CSV or Excel file here, and we'll take care of the rest.
        </p>
      </div>

      {error && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '12px 16px', borderRadius: 10,
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          color: '#ef4444', fontSize: '0.9rem',
          marginBottom: 24,
        }}>
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {success && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '16px', borderRadius: 10,
          background: 'rgba(16, 185, 129, 0.1)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          color: '#10b981', fontSize: '0.95rem',
          marginBottom: 24,
        }}>
          <CheckCircle size={18} />
          Awesome! We're taking you to your dataset now.
        </div>
      )}

      {/* Dropzone */}
      {!file && !success && (
        <div
          {...getRootProps()}
          className={`dropzone ${isDragActive ? 'active' : ''}`}
          style={{ marginBottom: 24 }}
        >
          <input {...getInputProps()} />
          <CloudUpload size={56} style={{ color: '#818cf8', marginBottom: 20 }} />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: 8 }}>
            {isDragActive ? 'Drop your file here' : 'Drag & drop your dataset'}
          </h3>
          <p style={{ color: '#94a3b8', marginBottom: 16 }}>
            or click to browse files
          </p>
          <div style={{
            display: 'flex', gap: 12, justifyContent: 'center',
            flexWrap: 'wrap',
          }}>
            <span style={{
              padding: '6px 14px', borderRadius: 8,
              background: 'rgba(99, 102, 241, 0.1)',
              color: '#818cf8', fontSize: '0.8rem', fontWeight: 500,
            }}>
              .CSV
            </span>
            <span style={{
              padding: '6px 14px', borderRadius: 8,
              background: 'rgba(16, 185, 129, 0.1)',
              color: '#10b981', fontSize: '0.8rem', fontWeight: 500,
            }}>
              .XLSX
            </span>
            <span style={{
              padding: '6px 14px', borderRadius: 8,
              background: 'rgba(245, 158, 11, 0.1)',
              color: '#f59e0b', fontSize: '0.8rem', fontWeight: 500,
            }}>
              Max 20MB
            </span>
          </div>
        </div>
      )}

      {/* Selected File */}
      {file && !success && (
        <div className="glass-card" style={{ padding: 24, marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{
                width: 48, height: 48, borderRadius: 12,
                background: 'rgba(99, 102, 241, 0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <FileSpreadsheet size={24} style={{ color: '#818cf8' }} />
              </div>
              <div>
                <p style={{ fontWeight: 600, marginBottom: 2 }}>{file.name}</p>
                <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>{formatSize(file.size)}</p>
              </div>
            </div>
            {!uploading && (
              <button
                onClick={removeFile}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: '#64748b', padding: 4,
                }}
              >
                <X size={20} />
              </button>
            )}
          </div>

          {/* Progress Bar */}
          {uploading && (
            <div style={{ marginTop: 20 }}>
              <div style={{
                display: 'flex', justifyContent: 'space-between',
                marginBottom: 8, fontSize: '0.85rem', color: '#94a3b8',
              }}>
                <span>Uploading & Processing...</span>
                <span>{progress}%</span>
              </div>
              <div style={{
                height: 6, borderRadius: 3,
                background: 'var(--color-surface-lighter)',
                overflow: 'hidden',
              }}>
                <div style={{
                  height: '100%', borderRadius: 3,
                  background: 'linear-gradient(90deg, #6366f1, #8b5cf6)',
                  width: `${progress}%`,
                  transition: 'width 0.3s ease',
                }} />
              </div>
            </div>
          )}

          {/* Upload Button */}
          {!uploading && (
            <button
              onClick={handleUpload}
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', marginTop: 20 }}
            >
              <UploadIcon size={18} /> Let's Analyze It
            </button>
          )}
        </div>
      )}
    </div>
  )
}
