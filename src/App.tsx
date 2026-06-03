import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import MyWishlist from './pages/MyWishlist';
import Friends from './pages/Friends';
import FriendDetail from './pages/FriendDetail';
import HolidayCalendar from './pages/HolidayCalendar';
import Settings from './pages/Settings';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/my-wishlist" element={<MyWishlist />} />
          <Route path="/friends" element={<Friends />} />
          <Route path="/friend/:id" element={<FriendDetail />} />
          <Route path="/holidays" element={<HolidayCalendar />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
