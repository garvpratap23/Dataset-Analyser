/**
 * Data Cleaning Engine
 * Handles: duplicate removal, empty columns, missing values,
 * outlier detection (IQR), and type conversion.
 */

function removeDuplicates(rows) {
  const seen = new Set()
  const unique = []
  let removed = 0

  for (const row of rows) {
    const key = JSON.stringify(row)
    if (!seen.has(key)) {
      seen.add(key)
      unique.push(row)
    } else {
      removed++
    }
  }

  return { rows: unique, removed }
}

function removeEmptyColumns(headers, rows) {
  const emptyColumns = []

  for (const h of headers) {
    const hasValue = rows.some(r => {
      const v = r[h]
      return v !== null && v !== undefined && String(v).trim() !== ''
    })
    if (!hasValue) {
      emptyColumns.push(h)
    }
  }

  if (emptyColumns.length === 0) {
    return { headers, rows, removed: 0 }
  }

  const newHeaders = headers.filter(h => !emptyColumns.includes(h))
  const newRows = rows.map(row => {
    const newRow = {}
    for (const h of newHeaders) {
      newRow[h] = row[h]
    }
    return newRow
  })

  return { headers: newHeaders, rows: newRows, removed: emptyColumns.length }
}

function handleMissingValues(headers, rows, columnTypes) {
  let filled = 0

  // Compute fill values
  const fillValues = {}
  for (const col of columnTypes) {
    const values = rows.map(r => r[col.name]).filter(v => v !== null && v !== undefined && String(v).trim() !== '')

    if (col.type === 'numeric') {
      const nums = values.map(Number).filter(n => !isNaN(n))
      if (nums.length > 0) {
        nums.sort((a, b) => a - b)
        const mid = Math.floor(nums.length / 2)
        fillValues[col.name] = nums.length % 2 === 0
          ? (nums[mid - 1] + nums[mid]) / 2
          : nums[mid] // median
      }
    } else {
      // Mode for categorical
      const freq = {}
      for (const v of values) {
        const s = String(v)
        freq[s] = (freq[s] || 0) + 1
      }
      let maxFreq = 0, mode = null
      for (const [val, count] of Object.entries(freq)) {
        if (count > maxFreq) {
          maxFreq = count
          mode = val
        }
      }
      fillValues[col.name] = mode
    }
  }

  // Apply fill
  const newRows = rows.map(row => {
    const newRow = { ...row }
    for (const col of columnTypes) {
      const v = newRow[col.name]
      if (v === null || v === undefined || String(v).trim() === '') {
        if (fillValues[col.name] !== undefined && fillValues[col.name] !== null) {
          newRow[col.name] = fillValues[col.name]
          filled++
        }
      }
    }
    return newRow
  })

  return { rows: newRows, filled }
}

function detectOutliers(headers, rows, columnTypes) {
  let detected = 0

  const numericCols = columnTypes.filter(c => c.type === 'numeric').map(c => c.name)

  for (const col of numericCols) {
    const values = rows.map(r => Number(r[col])).filter(n => !isNaN(n))
    if (values.length < 4) continue

    values.sort((a, b) => a - b)
    const q1Idx = Math.floor(values.length * 0.25)
    const q3Idx = Math.floor(values.length * 0.75)
    const q1 = values[q1Idx]
    const q3 = values[q3Idx]
    const iqr = q3 - q1
    const lower = q1 - 1.5 * iqr
    const upper = q3 + 1.5 * iqr

    for (const row of rows) {
      const v = Number(row[col])
      if (!isNaN(v) && (v < lower || v > upper)) {
        detected++
        // Cap outliers to the nearest bound
        row[col] = v < lower ? lower : upper
      }
    }
  }

  return { rows, detected }
}

function convertTypes(headers, rows, columnTypes) {
  let converted = 0

  for (const col of columnTypes) {
    if (col.type === 'numeric') {
      for (const row of rows) {
        const v = row[col.name]
        if (typeof v === 'string' && v.trim() !== '') {
          const num = Number(v)
          if (!isNaN(num)) {
            row[col.name] = num
            converted++
          }
        }
      }
    }
  }

  return { rows, converted }
}

/**
 * Main cleaning orchestrator
 */
function cleanDataset(headers, rows, columnTypes) {
  const summary = {
    duplicatesRemoved: 0,
    emptyColumnsRemoved: 0,
    missingValuesFilled: 0,
    outliersDetected: 0,
    typesConverted: 0,
  }

  // Step 1: Remove duplicates
  const dup = removeDuplicates(rows)
  rows = dup.rows
  summary.duplicatesRemoved = dup.removed

  // Step 2: Remove empty columns
  const empty = removeEmptyColumns(headers, rows)
  headers = empty.headers
  rows = empty.rows
  summary.emptyColumnsRemoved = empty.removed

  // Update column types for remaining headers
  const remainingTypes = columnTypes.filter(c => headers.includes(c.name))

  // Step 3: Convert types
  const conv = convertTypes(headers, rows, remainingTypes)
  rows = conv.rows
  summary.typesConverted = conv.converted

  // Step 4: Handle missing values
  const miss = handleMissingValues(headers, rows, remainingTypes)
  rows = miss.rows
  summary.missingValuesFilled = miss.filled

  // Step 5: Detect & cap outliers
  const outlier = detectOutliers(headers, rows, remainingTypes)
  rows = outlier.rows
  summary.outliersDetected = outlier.detected

  return {
    cleanedHeaders: headers,
    cleanedData: rows,
    summary,
  }
}

module.exports = { cleanDataset }
