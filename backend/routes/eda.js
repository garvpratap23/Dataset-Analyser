const express = require('express')
const auth = require('../middleware/auth')
const Dataset = require('../models/Dataset')
const { generateEDA } = require('../services/statsEngine')

const router = express.Router()

// POST /api/eda/generate/:datasetId
router.post('/generate/:datasetId', auth, async (req, res) => {
  try {
    const dataset = await Dataset.findOne({ _id: req.params.datasetId, userId: req.user.id })
    if (!dataset) {
      return res.status(404).json({ message: 'Dataset not found' })
    }

    // Use cleaned data if available, otherwise original
    const data = dataset.cleanedData || dataset.originalData
    const headers = dataset.cleanedHeaders || dataset.columns.map(c => c.name)

    if (!data || data.length === 0) {
      return res.status(400).json({ message: 'No data to analyze' })
    }

    // Generate EDA
    const eda = generateEDA(headers, data, dataset.columns)

    // Store EDA results
    dataset.edaSummary = eda
    dataset.status = 'analyzed'
    await dataset.save()

    res.json({
      datasetName: dataset.datasetName,
      ...eda,
    })
  } catch (error) {
    console.error('EDA generation error:', error)
    res.status(500).json({ message: 'EDA generation failed' })
  }
})

// GET /api/eda/:datasetId
router.get('/:datasetId', auth, async (req, res) => {
  try {
    const dataset = await Dataset.findOne({ _id: req.params.datasetId, userId: req.user.id })
    if (!dataset) {
      return res.status(404).json({ message: 'Dataset not found' })
    }

    if (!dataset.edaSummary) {
      return res.status(404).json({ message: 'EDA not generated yet. Generate EDA first.' })
    }

    res.json({
      datasetName: dataset.datasetName,
      ...dataset.edaSummary,
    })
  } catch (error) {
    console.error('Fetch EDA error:', error)
    res.status(500).json({ message: 'Failed to fetch EDA' })
  }
})

module.exports = router
