require('dotenv').config();
const mongoose = require('mongoose');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const bcrypt = require('bcrypt');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Hub.deleteMany({});
  await Hub.insertMany([
    { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
    { name: 'Vadodara Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
    { name: 'Surat South Hub', city: 'Surat', pincode: '395003', isOperational: false }
  ]);
  const email = 'agent@swiftparcel.test';
  await Customer.deleteOne({ email });
  await Customer.create({ name: 'SwiftParcel Agent', email, phone: '9999999999', password: await bcrypt.hash('Agent@123', 10), role: 'agent' });
  console.log('Seeded 3 hubs and agent login: agent@swiftparcel.test / Agent@123');
  await mongoose.disconnect();
}
seed().catch(error => { console.error(error); process.exit(1); });
