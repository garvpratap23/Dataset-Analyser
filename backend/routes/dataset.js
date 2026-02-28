const express = require('express')
const fs = require('fs')
const path = require('path')
const XLSX = require('xlsx')
const Papa = require('papaparse')
const auth = require('../middleware/auth')
const upload = require('../middleware/upload')
const Dataset = require('../models/Dataset')
const { parseFile, detectColumnTypes } = require('../services/fileParser')
const { cleanDataset } = require('../services/cleaningEngine')

const router = express.Router()

// POST /api/dataset/upload
router.post('/upload', auth, upload.single('dataset'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' })
    }

    // Parse file
    const { headers, rows } = parseFile(req.file.path, req.file.originalname)

    if (rows.length === 0) {
      return res.status(400).json({ message: 'File contains no data' })
    }

    // Detect column types
    const columnTypes = detectColumnTypes(headers, rows)

    // Create dataset
    const dataset = new Dataset({
      userId: req.user.id,
      datasetName: path.parse(req.file.originalname).name,
      originalName: req.file.originalname,
      rowCount: rows.length,
      columnCount: headers.length,
      columns: columnTypes,
      originalData: rows,
      status: 'uploaded',
    })

    await dataset.save()

    // Clean up uploaded file
    try { fs.unlinkSync(req.file.path) } catch (e) {}

    res.status(201).json(dataset)
  } catch (error) {
    console.error('Upload error:', error)
    // Clean up uploaded file on error
    if (req.file?.path) {
      try { fs.unlinkSync(req.file.path) } catch (e) {}
    }
    res.status(500).json({ message: error.message || 'Upload failed' })
  }
})

// POST /api/dataset/:id/clean
router.post('/:id/clean', auth, async (req, res) => {
  try {
    const dataset = await Dataset.findOne({ _id: req.params.id, userId: req.user.id })
    if (!dataset) {
      return res.status(404).json({ message: 'Dataset not found' })
    }

    const headers = dataset.columns.map(c => c.name)
    const rows = JSON.parse(JSON.stringify(dataset.originalData)) // deep clone

    const { cleanedHeaders, cleanedData, summary } = cleanDataset(headers, rows, dataset.columns)

    dataset.cleanedData = cleanedData
    dataset.cleanedHeaders = cleanedHeaders
    dataset.cleaningSummary = summary
    dataset.status = 'cleaned'
    await dataset.save()

    res.json(dataset)
  } catch (error) {
    console.error('Clean error:', error)
    res.status(500).json({ message: 'Data cleaning failed' })
  }
})

// GET /api/dataset/history
router.get('/history', auth, async (req, res) => {
  try {
    const datasets = await Dataset.find(
      { userId: req.user.id },
      { originalData: 0, cleanedData: 0, edaSummary: 0 }
    ).sort({ uploadDate: -1 })
    res.json(datasets)
  } catch (error) {
    console.error('History error:', error)
    res.status(500).json({ message: 'Failed to fetch dataset history' })
  }
})

// GET /api/dataset/:id
router.get('/:id', auth, async (req, res) => {
  try {
    const dataset = await Dataset.findOne({ _id: req.params.id, userId: req.user.id })
    if (!dataset) {
      return res.status(404).json({ message: 'Dataset not found' })
    }
    res.json(dataset)
  } catch (error) {
    console.error('Fetch dataset error:', error)
    res.status(500).json({ message: 'Failed to fetch dataset' })
  }
})

// DELETE /api/dataset/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const dataset = await Dataset.findOneAndDelete({ _id: req.params.id, userId: req.user.id })
    if (!dataset) {
      return res.status(404).json({ message: 'Dataset not found' })
    }
    res.json({ message: 'Dataset deleted' })
  } catch (error) {
    console.error('Delete error:', error)
    res.status(500).json({ message: 'Failed to delete dataset' })
  }
})

// GET /api/dataset/:id/download
router.get('/:id/download', auth, async (req, res) => {
  try {
    const dataset = await Dataset.findOne({ _id: req.params.id, userId: req.user.id })
    if (!dataset) {
      return res.status(404).json({ message: 'Dataset not found' })
    }

    const data = dataset.cleanedData || dataset.originalData
    const headers = dataset.cleanedHeaders || dataset.columns.map(c => c.name)
    const format = req.query.format || 'csv'

    if (format === 'xlsx') {
      // Generate Excel
      const ws = XLSX.utils.json_to_sheet(data, { header: headers })
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, 'Data')
      const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
      res.setHeader('Content-Disposition', `attachment; filename="${dataset.datasetName}_cleaned.xlsx"`)
      res.send(buffer)
    } else {
      // Generate CSV
      const csv = Papa.unparse(data, { columns: headers })
      res.setHeader('Content-Type', 'text/csv')
      res.setHeader('Content-Disposition', `attachment; filename="${dataset.datasetName}_cleaned.csv"`)
      res.send(csv)
    }
  } catch (error) {
    console.error('Download error:', error)
    res.status(500).json({ message: 'Download failed' })
  }
})

module.exports = router
