const path = require('node:path');
module.exports = {
  config: path.join(__dirname, 'src/config/sequelize.cjs'),
  'models-path': path.join(__dirname, 'src/database/models'),
  'migrations-path': path.join(__dirname, 'src/database/migrations'),
  'seeders-path': path.join(__dirname, 'src/database/seeders'),
};
