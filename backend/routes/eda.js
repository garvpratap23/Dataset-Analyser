const express = require('express')
const auth = require('../middleware/auth')
const Dataset = require('../models/Dataset')
const { generateEDA, computeLinearRegression } = require('../services/statsEngine')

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

// POST /api/eda/predict/:datasetId
router.post('/predict/:datasetId', auth, async (req, res) => {
  try {
    const { xColumn, yColumn } = req.body
    if (!xColumn || !yColumn) {
      return res.status(400).json({ message: 'X and Y columns are required' })
    }

    const dataset = await Dataset.findOne({ _id: req.params.datasetId, userId: req.user.id })
    if (!dataset) {
      return res.status(404).json({ message: 'Dataset not found' })
    }

    const data = dataset.cleanedData || dataset.originalData
    if (!data || data.length === 0) {
      return res.status(400).json({ message: 'No data to analyze' })
    }

    // Extract numeric arrays
    const xArray = data.map(r => Number(r[xColumn])).filter(n => !isNaN(n))
    const yArray = data.map(r => Number(r[yColumn])).filter(n => !isNaN(n))

    if (xArray.length < 2 || yArray.length < 2) {
      return res.status(400).json({ message: 'Selected columns must contain enough numeric data' })
    }

    // Ensure we only use rows where BOTH x and y are valid numbers
    const pairedData = data
      .map(r => ({ x: Number(r[xColumn]), y: Number(r[yColumn]) }))
      .filter(p => !isNaN(p.x) && !isNaN(p.y))

    const regression = computeLinearRegression(
      pairedData.map(p => p.x),
      pairedData.map(p => p.y)
    )

    if (!regression) {
      return res.status(400).json({ message: 'Could not compute regression for these columns' })
    }

    res.json({
      xColumn,
      yColumn,
      ...regression
    })
  } catch (error) {
    console.error('Prediction error:', error)
    res.status(500).json({ message: 'Failed to compute prediction' })
  }
})

module.exports = router
