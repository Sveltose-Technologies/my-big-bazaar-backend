/**
 * @file apps/api/models/Tax.js
 * @description Model for GST and platform statutory tax slabs
 */

import mongoose from 'mongoose';

const TaxSchema = new mongoose.Schema(
  {
    taxName: {
      type: String,
      required: [true, 'Tax name is required'],
      trim: true
    },
    name: {
      type: String,
      trim: true
    },
    taxPercentage: {
      type: Number,
      required: [true, 'Tax percentage is required'],
      min: [0, 'Tax percentage cannot be negative'],
      max: [100, 'Tax percentage cannot exceed 100']
    },
    value: {
      type: Number
    },
    type: {
      type: String,
      default: 'GST'
    },
    category: {
      type: String,
      default: 'both'
    },
    code: {
      type: String,
      default: ''
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true,
    collection: 'tax' // Maps to existing MongoDB Atlas collection
  }
);

export const Tax = mongoose.model('Tax', TaxSchema);
export default Tax;
