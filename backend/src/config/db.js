const { Sequelize } = require('sequelize');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './ot_database.sqlite', // SQLite database file
  logging: false, // Set to console.log to see SQL queries
});

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ SQLite Connected');
    
    // Sync all models (create tables if they don't exist)
    await sequelize.sync();
    console.log('✅ SQLite Tables Synced');
  } catch (error) {
    console.error(`❌ SQLite Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };
