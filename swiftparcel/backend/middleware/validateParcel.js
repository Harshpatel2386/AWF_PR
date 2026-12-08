module.exports = function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType, originHubId } = req.body;
  if (!destinationCity || !String(destinationCity).trim()) {
    return res.status(400).json({ success: false, message: 'destinationCity is required' });
  }
  if (typeof weightKg !== 'number' || !Number.isFinite(weightKg)) {
    return res.status(400).json({ success: false, message: 'weightKg must be a number' });
  }
  if (!['standard', 'express'].includes(serviceType || 'standard')) {
    return res.status(400).json({ success: false, message: 'serviceType must be standard or express' });
  }
  if (!originHubId) return res.status(400).json({ success: false, message: 'originHubId is required' });
  next();
};
