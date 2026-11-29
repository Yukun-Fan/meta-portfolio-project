import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout/Layout.jsx';
import BookingPage from './pages/BookingPage.jsx';
import ConfirmedBookingPage from './pages/ConfirmedBookingPage.jsx';
import Home from './pages/Home.jsx';
import NotFound from './pages/NotFound.jsx';

/**
 * Route table.
 *
 * `Layout` is a pathless layout route: it renders the header, the skip link, the
 * `<main>` landmark and the footer once, while the child routes swap the page
 * content inside `<Outlet />`.
 *
 * `/reservations/confirmed` is a real route (not a state flag) so a refresh or a
 * bookmark keeps showing the confirmation.
 */
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/reservations" element={<BookingPage />} />
        <Route path="/reservations/confirmed" element={<ConfirmedBookingPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
