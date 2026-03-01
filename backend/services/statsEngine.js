/**
 * Statistics & EDA Engine
 * Computes: overview, stats, histograms, box plots,
 * frequencies, correlation matrix, scatter data
 */

function computeOverview(headers, rows, columnTypes) {
  return {
    rowCount: rows.length,
    columnCount: headers.length,
    columnTypes: columnTypes.map(c => ({
      name: c.name,
      type: c.type,
      missing: c.missing,
      unique: c.unique,
    })),
  }
}

function computeStatistics(headers, rows, columnTypes) {
  const stats = {}
  const numericCols = columnTypes.filter(c => c.type === 'numeric')

  for (const col of numericCols) {
    const values = rows.map(r => Number(r[col.name])).filter(n => !isNaN(n))
    if (values.length === 0) continue

    values.sort((a, b) => a - b)
    const n = values.length
    const sum = values.reduce((s, v) => s + v, 0)
    const mean = sum / n
    const mid = Math.floor(n / 2)
    const median = n % 2 === 0 ? (values[mid - 1] + values[mid]) / 2 : values[mid]
    const variance = values.reduce((s, v) => s + (v - mean) ** 2, 0) / n
    const stdDev = Math.sqrt(variance)

    stats[col.name] = {
      mean,
      median,
      stdDev,
      min: values[0],
      max: values[n - 1],
      variance,
      count: n,
    }
  }

  return stats
}

function computeCorrelationMatrix(headers, rows, numericCols) {
  const n = rows.length
  if (n < 2 || numericCols.length < 2) return null

  // Extract numeric arrays
  const arrays = {}
  for (const col of numericCols) {
    arrays[col] = rows.map(r => Number(r[col]))
  }

  // Compute means
  const means = {}
  for (const col of numericCols) {
    means[col] = arrays[col].reduce((s, v) => s + v, 0) / n
  }

  // Compute correlation matrix
  const matrix = []
  for (let i = 0; i < numericCols.length; i++) {
    const row = []
    for (let j = 0; j < numericCols.length; j++) {
      const colA = numericCols[i]
      const colB = numericCols[j]

      let sumAB = 0, sumA2 = 0, sumB2 = 0
      for (let k = 0; k < n; k++) {
        const da = arrays[colA][k] - means[colA]
        const db = arrays[colB][k] - means[colB]
        sumAB += da * db
        sumA2 += da * da
        sumB2 += db * db
      }

      const denom = Math.sqrt(sumA2 * sumB2)
      row.push(denom === 0 ? 0 : sumAB / denom)
    }
    matrix.push(row)
  }

  return matrix
}

function computeFrequencies(headers, rows, categoricalCols) {
  const freqs = {}

  for (const col of categoricalCols) {
    const count = {}
    for (const row of rows) {
      const v = String(row[col] ?? 'null')
      count[v] = (count[v] || 0) + 1
    }
    freqs[col] = Object.entries(count)
      .map(([value, cnt]) => ({ value, count: cnt }))
      .sort((a, b) => b.count - a.count)
  }

  return freqs
}

function generateHistogramData(headers, rows, numericCols, binCount = 15) {
  const histograms = {}

  for (const col of numericCols) {
    const values = rows.map(r => Number(r[col])).filter(n => !isNaN(n))
    if (values.length === 0) continue

    const min = Math.min(...values)
    const max = Math.max(...values)
    const range = max - min || 1
    const bins = binCount
    const binWidth = range / bins

    const buckets = Array(bins).fill(0)
    for (const v of values) {
      let idx = Math.floor((v - min) / binWidth)
      if (idx >= bins) idx = bins - 1
      buckets[idx]++
    }

    histograms[col] = buckets.map((count, i) => {
      const start = min + i * binWidth
      const end = min + (i + 1) * binWidth
      return {
        label: start.toFixed(1),
        count,
        binRange: `${start.toFixed(2)} - ${end.toFixed(2)}`,
      }
    })
  }

  return histograms
}

function generateBoxPlotData(headers, rows, numericCols) {
  const boxPlots = {}

  for (const col of numericCols) {
    const values = rows.map(r => Number(r[col])).filter(n => !isNaN(n))
    if (values.length === 0) continue

    values.sort((a, b) => a - b)
    const n = values.length
    const q1Idx = Math.floor(n * 0.25)
    const q3Idx = Math.floor(n * 0.75)
    const medIdx = Math.floor(n * 0.5)

    boxPlots[col] = {
      min: values[0],
      q1: values[q1Idx],
      median: n % 2 === 0 ? (values[medIdx - 1] + values[medIdx]) / 2 : values[medIdx],
      q3: values[q3Idx],
      max: values[n - 1],
    }
  }

  return boxPlots
}

function generateScatterData(rows, numericCols, maxPoints = 500) {
  if (numericCols.length < 2) return []
  // Sample data if too many rows
  const sampled = rows.length > maxPoints
    ? rows.filter((_, i) => i % Math.ceil(rows.length / maxPoints) === 0)
    : rows

  return sampled.map(row => {
    const point = {}
    for (const col of numericCols) {
      point[col] = Number(row[col]) || 0
    }
    return point
  })
}

/**
 * Generate full EDA
 */
function generateEDA(headers, rows, columnTypes) {
  const numericCols = columnTypes.filter(c => c.type === 'numeric').map(c => c.name)
  const categoricalCols = columnTypes.filter(c => c.type === 'categorical').map(c => c.name)

  const overview = computeOverview(headers, rows, columnTypes)
  const statistics = computeStatistics(headers, rows, columnTypes)
  const correlationMatrix = computeCorrelationMatrix(headers, rows, numericCols)
  const frequencies = computeFrequencies(headers, rows, categoricalCols)
  const histograms = generateHistogramData(headers, rows, numericCols)
  const boxPlots = generateBoxPlotData(headers, rows, numericCols)
  const scatterData = generateScatterData(rows, numericCols)

  return {
    overview,
    statistics,
    correlationMatrix,
    frequencies,
    histograms,
    boxPlots,
    scatterData,
    numericColumns: numericCols,
    categoricalColumns: categoricalCols,
  }
}

/**
 * Compute Linear Regression: y = mx + b
 */
function computeLinearRegression(xArray, yArray) {
  const n = xArray.length;
  if (n !== yArray.length || n < 2) return null;

  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0, sumY2 = 0;
  for (let i = 0; i < n; i++) {
    const x = xArray[i];
    const y = yArray[i];
    sumX += x;
    sumY += y;
    sumXY += x * y;
    sumX2 += x * x;
    sumY2 += y * y;
  }

  const denominator = (n * sumX2 - sumX * sumX);
  if (denominator === 0) return null;

  const m = (n * sumXY - sumX * sumY) / denominator;
  const b = (sumY - m * sumX) / n;

  // Correlation coefficient (r)
  const rNum = (n * sumXY - sumX * sumY);
  const rDen = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
  const r = rDen === 0 ? 0 : rNum / rDen;

  // Points for trend line (start and end)
  const xMin = Math.min(...xArray);
  const xMax = Math.max(...xArray);
  const trendLine = [
    { x: xMin, y: m * xMin + b },
    { x: xMax, y: m * xMax + b }
  ];

  return {
    m, b,
    rSquared: r * r,
    trendLine
  };
}

module.exports = { generateEDA, computeLinearRegression }
