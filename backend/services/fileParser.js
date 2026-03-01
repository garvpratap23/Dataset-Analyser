const fs = require('fs')
const path = require('path')
const Papa = require('papaparse')
const XLSX = require('xlsx')

/**
 * Parse a file (CSV or XLSX) and return { headers, rows }
 * rows is an array of objects keyed by header name
 */
function parseFile(filePath, originalName) {
  const ext = path.extname(originalName).toLowerCase()

  if (ext === '.csv') {
    return parseCSV(filePath)
  } else if (ext === '.xlsx' || ext === '.xls') {
    return parseXLSX(filePath)
  } else {
    throw new Error(`Unsupported file format: ${ext}`)
  }
}

function parseCSV(filePath) {
  const fileContent = fs.readFileSync(filePath, 'utf-8')
  const result = Papa.parse(fileContent, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
    transformHeader: (h) => h.trim(),
  })

  return {
    headers: result.meta.fields || [],
    rows: result.data,
  }
}

function parseXLSX(filePath) {
  const workbook = XLSX.readFile(filePath)
  const sheetName = workbook.SheetNames[0]
  const sheet = workbook.Sheets[sheetName]
  const data = XLSX.utils.sheet_to_json(sheet, { defval: null })

  if (data.length === 0) {
    return { headers: [], rows: [] }
  }

  const headers = Object.keys(data[0])
  return { headers, rows: data }
}

/**
 * Detect column types from the data
 */
function detectColumnTypes(headers, rows) {
  return headers.map((name) => {
    const values = rows.map(r => r[name]).filter(v => v !== null && v !== undefined && v !== '')
    const total = rows.length
    const missing = total - values.length
    const unique = new Set(values.map(String)).size

    // Detect numeric
    const numericCount = values.filter(v => {
      if (typeof v === 'number') return true
      if (typeof v !== 'string') return false
      const trimmed = v.trim()
      return trimmed !== '' && !isNaN(Number(trimmed))
    }).length
    const isNumeric = numericCount > values.length * 0.5 // Lowered to 50%

    // Detect date
    const dateCount = values.filter(v => {
      if (typeof v !== 'string') return false
      const d = new Date(v)
      return !isNaN(d.getTime()) && v.length > 4 && /^\d/.test(v)
    }).length
    const isDate = dateCount > values.length * 0.6

    let type = 'categorical'
    if (isNumeric) type = 'numeric'
    else if (isDate) type = 'date'

    return { name, type, missing, unique }
  })
}

module.exports = { parseFile, detectColumnTypes }
