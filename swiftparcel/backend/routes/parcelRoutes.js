const express = require('express');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const parcelEvents = require('../events/parcelEvents');
const router = express.Router();
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

router.post('/', authGuard, authorize('customer'), validateParcel, async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.body.originHubId);
    if (!hub || !hub.isOperational) return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational' });
    if (req.body.weightKg < 0.1 || req.body.weightKg > 30) return res.status(400).json({ success: false, message: 'Weight must be between 0.1 and 30 kg' });
    const base = 50 + 20 * req.body.weightKg;
    const charge = Math.round(req.body.serviceType === 'express' ? base * 1.5 : base);
    const trackingId = `SP${Date.now()}${Math.floor(100 + Math.random() * 900)}`;
    const parcel = await Parcel.create({ trackingId, customerId: req.user.id, originHubId: hub._id, destinationCity: req.body.destinationCity, weightKg: req.body.weightKg, serviceType: req.body.serviceType || 'standard', charge });
    const customer = await Customer.findById(req.user.id);
    parcelEvents.emit('parcel-booked', { trackingId, destinationCity: parcel.destinationCity, email: customer.email });
    res.status(201).json({ success: true, message: 'Parcel booked successfully', parcel });
  } catch (error) { next(error); }
});

router.get('/my', authGuard, authorize('customer'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id }).populate('originHubId', 'name city').sort({ createdAt: -1 });
    res.json({ success: true, parcels });
  } catch (error) { next(error); }
});

router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    if (String(parcel.customerId) !== req.user.id) return res.status(403).json({ success: false, message: 'You can cancel only your own parcel' });
    if (parcel.status !== 'booked') return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
    parcel.status = 'cancelled';
    await parcel.save();
    res.json({ success: true, parcel });
  } catch (error) { next(error); }
});

router.patch('/:id/status', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    const current = FLOW.indexOf(parcel.status);
    const nextStatus = FLOW[current + 1];
    if (!nextStatus || req.body.status !== nextStatus) return res.status(400).json({ success: false, message: 'Status must move forward exactly one step', expected: nextStatus || 'no further status' });
    parcel.status = nextStatus;
    await parcel.save();
    res.json({ success: true, parcel });
  } catch (error) { next(error); }
});

module.exports = router;
