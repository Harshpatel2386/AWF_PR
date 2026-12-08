const express = require('express');
const NodeCache = require('node-cache');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const router = express.Router();
const cache = new NodeCache({ stdTTL: 60, checkperiod: 10 });
const CACHE_KEY = 'hubs:all';

router.get('/', async (req, res, next) => {
  try {
    const cached = cache.get(CACHE_KEY);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.json({ success: true, hubs: cached });
    }
    const hubs = await Hub.find().sort({ city: 1 });
    cache.set(CACHE_KEY, hubs);
    res.set('X-Cache', 'MISS');
    res.json({ success: true, hubs });
  } catch (error) { next(error); }
});

router.patch('/:id', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });
    hub.isOperational = !hub.isOperational;
    await hub.save();
    cache.del(CACHE_KEY);
    res.json({ success: true, hub, message: 'Hub status updated; cache cleared' });
  } catch (error) { next(error); }
});

module.exports = router;
