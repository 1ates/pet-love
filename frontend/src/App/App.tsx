import { useEffect, type ReactNode } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { restore, type AppDispatch, type RootState } from '../store';
import { Header } from '../components/Header/Header';
import { Loader } from '../components/Common';
import { Home } from '../pages/Home/Home';
import { News } from '../pages/News/News';
import { Notices } from '../pages/Notices/Notices';
import { Friends } from '../pages/Friends/Friends';
import { Login, Register } from '../pages/Auth/Auth';
import { Profile } from '../pages/Profile/Profile';
import { AddPet } from '../pages/AddPet/AddPet';
import { NotFound } from '../pages/NotFound/NotFound';

/* Home renders its own header inside the yellow hero card, so the shell header
   is skipped there. Every other page uses the normal sticky header. */
function Layout() {
  const { pathname } = useLocation();
  // Home draws its own header inside the hero; the auth screens use the wider
  // 32px side margin measured in the file instead of the 64px text gutter.
  const isHome = pathname === '/home';
  const isAuth = pathname === '/login' || pathname === '/register';
  return (
    <>
      {!isHome && <Header />}
      <main>
        {isHome ? <Outlet />
          : isAuth ? <div className="container--fluid"><Outlet /></div>
          : <div className="container"><Outlet /></div>}
      </main>
    </>
  );
}

/* Guards wait for the session to be restored before deciding, so a reload does
   not flash the login page for a signed-in user. */
function PrivateRoute({ children }: { children: ReactNode }) {
  const { user, restored } = useSelector((state: RootState) => state.auth);
  if (!restored) return <div className="page"><Loader label="Checking your session" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { user, restored } = useSelector((state: RootState) => state.auth);
  if (!restored) return <div className="page"><Loader label="Checking your session" /></div>;
  if (user) return <Navigate to="/profile" replace />;
  return <>{children}</>;
}

export function App() {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => { dispatch(restore()); }, [dispatch]);

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<Home />} />
        <Route path="/news" element={<News />} />
        <Route path="/notices" element={<Notices />} />
        <Route path="/friends" element={<Friends />} />

        <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
        <Route path="/register" element={<PublicOnlyRoute><Register /></PublicOnlyRoute>} />

        <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
        <Route path="/add-pet" element={<PrivateRoute><AddPet /></PrivateRoute>} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}