import { useEffect, type ReactNode } from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { restore, type AppDispatch, type RootState } from './store';
import { Header } from './Header';
import { Loader } from './ui';
import { Home } from './pages/Home';
import { News } from './pages/News';
import { Notices } from './pages/Notices';
import { Friends } from './pages/Friends';
import { Login, Register } from './pages/Auth';
import { Profile } from './pages/Profile';
import { AddPet } from './pages/AddPet';
import { NotFound } from './pages/NotFound';

function Layout() {
  return (
    <>
      <Header />
      <main>
        <div className="container"><Outlet /></div>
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
