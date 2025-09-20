const mongoose = require('mongoose');

const sportSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Sport name is required'],
    trim: true,
    unique: true
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['indoor', 'outdoor', 'water', 'winter', 'combat', 'other']
  },
  equipment: [{
    type: String,
    trim: true
  }],
  minPlayers: {
    type: Number,
    required: [true, 'Minimum players is required'],
    min: 1
  },
  maxPlayers: {
    type: Number,
    required: [true, 'Maximum players is required'],
    min: 1
  },
  duration: {
    type: Number,
    required: [true, 'Duration is required'],
    min: 15
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // false for default sports
  }
}, {
  timestamps: true
});

// Fix old sports without isActive
sportSchema.statics.fixOldSports = async function() {
  try {
    const result = await this.updateMany(
      { isActive: { $exists: false } },
      { $set: { isActive: true } }
    );
    if (result.modifiedCount > 0) {
      console.log(`✅ Updated ${result.modifiedCount} old sports with isActive: true`);
    }
  } catch (err) {
    console.error('Error updating old sports:', err);
  }
};

// Add default sports if they don’t exist
sportSchema.statics.addDefaultSports = async function() {
  const defaults = [
    { name: 'Football', description: 'Team sport played with a spherical ball.', category: 'outdoor', minPlayers: 11, maxPlayers: 11, duration: 90 },
    { name: 'Basketball', description: 'Team sport played on a rectangular court.', category: 'indoor', minPlayers: 5, maxPlayers: 5, duration: 48 },
    { name: 'Tennis', description: 'Racket sport played individually or in pairs.', category: 'outdoor', minPlayers: 1, maxPlayers: 2, duration: 60 },
    { name: 'Swimming', description: 'Individual or team sport in water.', category: 'water', minPlayers: 1, maxPlayers: 1, duration: 30 },
    { name: 'Chess', description: 'Strategic board game played indoors.', category: 'indoor', minPlayers: 2, maxPlayers: 2, duration: 60 }
  ];

  for (const sport of defaults) {
    const exists = await this.findOne({ name: new RegExp(`^${sport.name}$`, 'i') });
    if (!exists) {
      await this.create(sport);
      console.log(`✅ Default sport added: ${sport.name}`);
    }
  }
};

const Sport = mongoose.model('Sport', sportSchema);

// Run fixes and add defaults on load
(async () => {
  await Sport.fixOldSports();
  await Sport.addDefaultSports();
})();

module.exports = Sport;
