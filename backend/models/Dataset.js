const mongoose = require('mongoose')

const datasetSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  datasetName: {
    type: String,
    required: true,
    trim: true,
  },
  originalName: {
    type: String,
    required: true,
  },
  uploadDate: {
    type: Date,
    default: Date.now,
  },
  rowCount: {
    type: Number,
    default: 0,
  },
  columnCount: {
    type: Number,
    default: 0,
  },
  columns: [{
    name: String,
    type: {
      type: String,
      enum: ['numeric', 'categorical', 'date', 'unknown'],
      default: 'unknown',
    },
    missing: { type: Number, default: 0 },
    unique: { type: Number, default: 0 },
  }],
  originalData: {
    type: mongoose.Schema.Types.Mixed,
    default: [],
  },
  cleanedData: {
    type: mongoose.Schema.Types.Mixed,
    default: null,
  },
  cleanedHeaders: {
    type: [String],
    default: null,
  },
  cleaningSummary: {
    duplicatesRemoved: { type: Number, default: 0 },
    emptyColumnsRemoved: { type: Number, default: 0 },
    missingValuesFilled: { type: Number, default: 0 },
    outliersDetected: { type: Number, default: 0 },
    typesConverted: { type: Number, default: 0 },
  },
  edaSummary: {
    type: mongoose.Schema.Types.Mixed,
    default: null,
  },
  status: {
    type: String,
    enum: ['uploaded', 'cleaned', 'analyzed'],
    default: 'uploaded',
  },
})

module.exports = mongoose.model('Dataset', datasetSchema)
