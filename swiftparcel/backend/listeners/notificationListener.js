const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} tracking=${trackingId} email=${email}`);
    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log(`[NOTIFY] done ${new Date().toISOString()} tracking=${trackingId} destination=${destinationCity}`);
  } catch (error) {
    console.error('[NOTIFY] listener error:', error.message);
  }
});
