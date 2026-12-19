require('dotenv').config();
const mongoose = require('mongoose');
const Incident = require('./models/Incident');

const sampleIncidents = [
  { title: 'Elevated API latency in eu-west-1', service: 'Payments API', severity: 'critical', status: 'investigating', owner: 'Maya Chen', description: 'P95 latency rose above 2 seconds after the latest deployment. Reviewing traces and rollback options.' },
  { title: 'Webhook delivery retries increasing', service: 'Event Gateway', severity: 'high', status: 'open', owner: 'Arjun Mehta', description: 'Retry volume is climbing for a subset of customer endpoints.' },
  { title: 'Intermittent dashboard timeouts', service: 'Control Plane', severity: 'medium', status: 'open', owner: 'Nina Patel', description: 'A small number of dashboard requests are timing out during peak traffic.' },
  { title: 'Certificate rotation completed', service: 'Identity Service', severity: 'low', status: 'resolved', owner: 'Leo Kim', description: 'Expired certificate was replaced and health checks are passing.' }
];

async function seed() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required');
  await mongoose.connect(process.env.MONGODB_URI);
  const existingCount = await Incident.countDocuments();
  if (existingCount > 0) {
    throw new Error(`Seed cancelled: ${existingCount} incidents already exist. Use an empty local database.`);
  }
  await Incident.insertMany(sampleIncidents);
  console.info(`Inserted ${sampleIncidents.length} sample incidents.`);
  await mongoose.disconnect();
}
seed().catch(async (error) => { console.error(error.message); await mongoose.disconnect(); process.exitCode = 1; });
