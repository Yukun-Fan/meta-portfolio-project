import { useCallback, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import ConfirmedBooking from '../components/ConfirmedBooking/ConfirmedBooking.jsx';
import useDocumentTitle from '../hooks/useDocumentTitle.js';
import { clearBooking, loadBooking } from '../utils/bookingStorage.js';

/**
 * Success route (`/reservations/confirmed`).
 *
 * The booking is read from `sessionStorage` rather than from component state,
 * so the confirmation survives a reload and can be bookmarked or reopened from
 * the browser history. Opening the route without a stored booking (a shared
 * link, or after "Book another table" cleared it) sends the guest back to the
 * empty form with `<Navigate replace>` so the dead URL is not kept in history.
 */
export default function ConfirmedBookingPage() {
  const [booking] = useState(loadBooking);
  const navigate = useNavigate();

  useDocumentTitle('Booking confirmed');

  const handleBookAnother = useCallback(() => {
    clearBooking();
    navigate('/reservations');
  }, [navigate]);

  if (!booking) {
    return <Navigate to="/reservations" replace />;
  }

  return (
    <ConfirmedBooking
      booking={booking}
      onBookAnother={handleBookAnother}
      onCancelled={clearBooking}
    />
  );
}
