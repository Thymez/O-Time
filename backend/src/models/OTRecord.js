const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const Member = require('./Member');
const User = require('./User');

const OTRecord = sequelize.define('OTRecord', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  date: { type: DataTypes.DATE, allowNull: false },
  multiplier: { 
    type: DataTypes.FLOAT, 
    allowNull: false,
    validate: { isIn: [[1, 1.5, 3]] }
  },
  hours: { 
    type: DataTypes.FLOAT, 
    allowNull: false,
    validate: { min: 0.5 }
  }
});

// Relationships
Member.hasMany(OTRecord, { foreignKey: 'memberId', as: 'records', onDelete: 'SET NULL' });
OTRecord.belongsTo(Member, { foreignKey: 'memberId', as: 'memberId_ref', onDelete: 'SET NULL' });

User.hasMany(OTRecord, { foreignKey: 'createdBy' });
OTRecord.belongsTo(User, { foreignKey: 'createdBy' });

module.exports = OTRecord;
