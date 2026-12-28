import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { RainSceneProvider } from '../context/RainSceneContext';

export function PublicLayout() {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <RainSceneProvider>
      <div className="flex min-h-screen flex-col text-white">
        <Navbar />
        <main className={`flex-1 ${isHome ? '' : 'ra-subpage'}`}>
          <Outlet />
        </main>
        <Footer />
      </div>
    </RainSceneProvider>
  );
}
