import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout, type AppDispatch, type RootState } from './store';
import { CloseIcon, MenuIcon, Modal } from './ui';

const links = [
  { to: '/news', label: 'News' },
  { to: '/notices', label: 'Find pet' },
  { to: '/friends', label: 'Our friends' },
];

function Avatar({ user }: { user: { name: string; avatar?: string | null } }) {
  if (user.avatar) return <img src={user.avatar} alt="" />;
  return <span className="avatar" aria-hidden="true">{user.name.slice(0, 1).toUpperCase()}</span>;
}

/**
 * hero: rendered white-on-brand inside the Home hero card — no page background,
 * nav pills outlined in white, white user chip.
 */
export function Header({ hero = false }: { hero?: boolean }) {
  const [drawer, setDrawer] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const user = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => { setDrawer(false); }, [location.pathname]);

  useEffect(() => {
    if (!drawer) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setDrawer(false); };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [drawer]);

  const doLogout = () => {
    setConfirmLogout(false);
    dispatch(logout());
    navigate('/home');
  };

  return (
    <header className={`site-header${hero ? ' site-header--hero' : ''}`}>
      <div className={hero ? 'site-header__inner' : 'container site-header__inner'}>
        <Link to="/home" className="logo" aria-label="Petlove home">
          petl<span className="logo__heart" aria-hidden="true">♥</span>ve
        </Link>

        <nav className="nav" aria-label="Main">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={({ isActive }) => `nav__link${isActive ? ' is-active' : ''}`}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          {user ? (
            <>
              <button type="button" className="link-upper" onClick={() => setConfirmLogout(true)}>Log out</button>
              <Link to="/profile" className="user-chip">
                <Avatar user={user} />
                <span>{user.name}</span>
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" className="link-upper">Log in</Link>
              <Link to="/register" className="pill">Registration</Link>
            </>
          )}
        </div>

        <div className="header-tools">
          {user ? (
            <Link to="/profile" className="user-chip" aria-label={`Profile of ${user.name}`}>
              <Avatar user={user} />
            </Link>
          ) : null}
          <button
            type="button"
            className="icon-action"
            aria-label="Open menu"
            aria-expanded={drawer}
            aria-controls="site-drawer"
            onClick={() => setDrawer(true)}
          >
            <MenuIcon />
          </button>
        </div>
      </div>

      {drawer ? (
        <>
          <div className="drawer-scrim" onClick={() => setDrawer(false)} aria-hidden="true" />
          <aside className="drawer" id="site-drawer" aria-label="Menu">
            <div className="drawer__head">
              <span className="logo">
                petl<span className="logo__heart" aria-hidden="true">♥</span>ve
              </span>
              <button type="button" className="drawer__close" onClick={() => setDrawer(false)} aria-label="Close menu">
                <CloseIcon size={20} />
              </button>
            </div>

            <div className="drawer__menu">
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) => `drawer__link${isActive ? ' is-active' : ''}`}
                >
                  {link.label}
                </NavLink>
              ))}
            </div>

            <div className="drawer__btns">
              {user ? (
                <>
                  <Link to="/profile" className="drawer__btn">Profile</Link>
                  <button type="button" className="drawer__btn drawer__btn--solid" onClick={() => setConfirmLogout(true)}>
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="drawer__btn">Log in</Link>
                  <Link to="/register" className="drawer__btn drawer__btn--solid">Registration</Link>
                </>
              )}
            </div>
          </aside>
        </>
      ) : null}

      {confirmLogout ? (
        <Modal title="Already leaving?" onClose={() => setConfirmLogout(false)}>
          <p className="modal__text">We are sad to see you go. Are you sure you want to log out?</p>
          <div className="modal__actions modal__actions--row">
            <button type="button" className="btn btn--ghost" onClick={() => setConfirmLogout(false)}>Cancel</button>
            <button type="button" className="btn btn--solid" onClick={doLogout}>Yes</button>
          </div>
        </Modal>
      ) : null}
    </header>
  );
}
