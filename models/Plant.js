const mongoose = require('mongoose');

const plantSchema = new mongoose.Schema({
  plantName: { type: String, required: true, trim: true },
  wateringFrequency: { type: Number, required: true },       // days
  sunlightHours: { type: Number, required: true },           // hours
  fertilizingFrequency: { type: Number, required: true }     // days
}, { timestamps: true });

// Transform _id to id for frontend expectations
plantSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

module.exports = mongoose.model('Plant', plantSchema);
