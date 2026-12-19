require('dotenv').config(); const app = require('./app'); const connectDatabase = require('./config/db'); const port = Number(process.env.PORT) || 5000;
connectDatabase(process.env.MONGODB_URI).then(() => app.listen(port, () => console.info(`CloudPulse API listening on ${port}`))).catch((error) => { console.error(`Database connection failed: ${error.message}`); process.exit(1); });
