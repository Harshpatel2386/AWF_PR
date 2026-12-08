const colors = { booked: 'blue', 'in-transit': 'orange', 'out-for-delivery': 'purple', delivered: 'green', cancelled: 'grey' };
export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  return <article className="parcel-card">
    <div className="parcel-card-top"><div><span className="eyebrow">TRACKING ID</span><h3>{trackingId}</h3></div><span className={`status-pill ${colors[status] || 'grey'}`}>{status}</span></div>
    <div className="parcel-destination"><span className="destination-icon">↗</span><div><span className="eyebrow">DELIVERING TO</span><strong>{destinationCity}</strong></div></div>
    <div className="parcel-meta"><div><span className="eyebrow">WEIGHT</span><strong>{weightKg} kg</strong></div><div><span className="eyebrow">SERVICE</span><strong>{serviceType}{serviceType === 'express' && <span className="express-tag">EXPRESS</span>}</strong></div><div><span className="eyebrow">CHARGE</span><strong>₹{charge}</strong></div></div>
    {status === 'booked' && <button className="cancel-button" onClick={() => onCancel(trackingId)}>Cancel parcel</button>}
  </article>;
}
