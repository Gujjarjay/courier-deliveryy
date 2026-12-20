import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import bookingService from '../../services/bookingService';
import './TrackingPage.scss';

const TrackingPage = () => {
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingResult, setTrackingResult] = useState(null);

  const handleTrack = async (e) => {
    e.preventDefault();

    if (!trackingNumber.trim()) {
      toast.error('Please enter a tracking number');
      return;
    }

    try {
      const response = await bookingService.trackBooking(trackingNumber.trim());
      const booking = response.booking;

      if (!booking) {
        toast.error('Tracking information not found for this ID');
        setTrackingResult(null);
        return;
      }

      setTrackingResult({
        number: booking.trackingNumber || trackingNumber,
        status: booking.status || 'Unknown',
        from: booking.pickupCity || booking.pickupAddress || 'Unknown',
        to: booking.deliveryCity || booking.deliveryAddress || 'Unknown',
        location: booking.deliveryCity || 'Unknown',
        estimatedDelivery: booking.pickupDate
          ? new Date(booking.pickupDate).toLocaleDateString()
          : 'TBD',
        steps: [
          { status: 'Order Placed', date: booking.createdAt ? new Date(booking.createdAt).toLocaleDateString() : 'N/A', completed: true },
          { status: 'Package Picked Up', date: booking.pickupDate ? new Date(booking.pickupDate).toLocaleDateString() : 'N/A', completed: booking.pickupDate ? true : false },
          { status: 'In Transit', date: 'N/A', completed: booking.status === 'in-transit' || booking.status === 'out-for-delivery' || booking.status === 'delivered' },
          { status: 'Out for Delivery', date: 'N/A', completed: booking.status === 'out-for-delivery' || booking.status === 'delivered' },
          { status: 'Delivered', date: booking.status === 'delivered' ? new Date(booking.updatedAt || Date.now()).toLocaleDateString() : 'Pending', completed: booking.status === 'delivered' }
        ]
      });
    } catch (error) {
      console.error('Tracking error:', error);
      if (error.response && error.response.status === 404) {
        toast.error('Tracking ID not found');
      } else {
        toast.error('Error fetching tracking data');
      }
      setTrackingResult(null);
    }
  };

  return (
    <div className="tracking-page">
      <section className="tracking-hero">
        <div className="tracking-hero__container">
          <motion.h1 className="tracking-hero__title" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
            Track Your Parcel
          </motion.h1>
          <motion.p className="tracking-hero__subtitle" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            Enter your tracking number to get real-time updates
          </motion.p>
        </div>
      </section>

      <section className="tracking-form-section">
        <div className="tracking-form-section__container">
          <motion.div className="tracking-form-wrapper" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <form onSubmit={handleTrack} className="tracking-form">
              <input
                type="text"
                placeholder="Enter tracking number (e.g., 53327472734)"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                required
                className="tracking-input"
              />
              <button
                type="submit"
                className="tracking-submit-btn"
              >
                Track Package
              </button>
            </form>
          </motion.div>
        </div>
      </section>

      {trackingResult && (
        <section className="tracking-result">
          <div className="tracking-result__container">
            <motion.div
              className="result-card"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="result-header">
                <h2>Tracking #{trackingResult.number}</h2>
                <span className="status-badge">{trackingResult.status}</span>
              </div>
              <div className="result-info">
                <p><strong>From:</strong> {trackingResult.from}</p>
                <p><strong>To:</strong> {trackingResult.to}</p>
                <p><strong>Current Location:</strong> {trackingResult.location}</p>
                <p><strong>Estimated Delivery:</strong> {trackingResult.estimatedDelivery}</p>
              </div>

              <div className="timeline">
                {trackingResult.steps.map((step, index) => (
                  <div key={index} className={`timeline-item ${step.completed ? 'completed' : ''}`}>
                    <div className="timeline-icon">
                      {step.completed ? '✓' : '○'}
                    </div>
                    <div className="timeline-content">
                      <h4>{step.status}</h4>
                      <p>{step.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>
      )}
    </div>
  );
};

export default TrackingPage;
