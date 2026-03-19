const { Sequelize } = require('sequelize');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './backend/ot_database.sqlite',
  logging: false
});

async function checkUsers() {
  try {
    const [results] = await sequelize.query('SELECT * FROM Users;');
    console.log(results);
  } catch (err) {
    console.error(err);
  } finally {
    sequelize.close();
  }
}

checkUsers();
