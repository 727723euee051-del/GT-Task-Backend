const Plant = require('../models/Plant');

/** Add a plant */
exports.addPlant = async (req, res) => {
  try {
    const { plantName, wateringFrequency, sunlightHours, fertilizingFrequency } = req.body;
    // Basic validation
    if (
      !plantName ||
      wateringFrequency === undefined ||
      sunlightHours === undefined ||
      fertilizingFrequency === undefined
    ) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    const newPlant = new Plant({
      plantName,
      wateringFrequency,
      sunlightHours,
      fertilizingFrequency
    });

    const saved = await newPlant.save();
    return res.status(200).json(saved.toJSON());
  } catch (err) {
    console.error('Add plant error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
};

/** Get all plants */
exports.getPlants = async (req, res) => {
  try {
    const plants = await Plant.find().sort({ createdAt: 1 });
    return res.status(200).json(plants.map(p => p.toJSON()));
  } catch (err) {
    console.error('Get plants error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
};

/** Generate care plan */
exports.getCarePlan = async (req, res) => {
  try {
    const { method } = req.query;

    let plants;
    if (method === 'water') {
      // Sort by wateringFrequency ascending (need more often first = smaller days)
      plants = await Plant.find().sort({ wateringFrequency: 1 });
    } else if (method === 'sunlight') {
      // Sort by sunlightHours descending (more sunlight first)
      plants = await Plant.find().sort({ sunlightHours: -1 });
    } else {
      // If method missing or unrecognized, return bad request
      return res.status(400).json({ error: 'Invalid method. Use ?method=water or ?method=sunlight' });
    }

    return res.status(200).json(plants.map(p => p.toJSON()));
  } catch (err) {
    console.error('Get care plan error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
};

/** Delete plant by id */
exports.deletePlant = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Plant.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Plant not found' });
    }
    return res.status(200).json({ message: 'Plant deleted successfully' });
  } catch (err) {
    console.error('Delete plant error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
};

/** Update plant by id */
exports.updatePlant = async (req, res) => {
  try {
    const { id } = req.params;
    const { plantName, wateringFrequency, sunlightHours, fertilizingFrequency } = req.body;
    
    // Basic validation
    if (
      !plantName ||
      wateringFrequency === undefined ||
      sunlightHours === undefined ||
      fertilizingFrequency === undefined
    ) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    const updatedPlant = await Plant.findByIdAndUpdate(
      id,
      {
        plantName,
        wateringFrequency,
        sunlightHours,
        fertilizingFrequency,
        updatedAt: new Date()
      },
      { new: true, runValidators: true }
    );

    if (!updatedPlant) {
      return res.status(404).json({ error: 'Plant not found' });
    }

    return res.status(200).json(updatedPlant.toJSON());
  } catch (err) {
    console.error('Update plant error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
};
