import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout, type AppDispatch, type RootState } from './store';
import { Modal } from './ui';

const links = [
  { to: '/news', label: 'News' },
  { to: '/notices', label: 'Find pet' },
  { to: '/friends', label: 'Our friends' },
];

function Avatar({ user }: { user: { name: string; avatar?: string | null } }) {
  if (user.avatar) return <img src={user.avatar} alt="" />;
  return <span className="avatar" aria-hidden="true">{user.name.slice(0, 1).toUpperCase()}</span>;
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const user = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const closeMenu = () => setMenuOpen(false);

  const doLogout = () => {
    setConfirmLogout(false);
    closeMenu();
    dispatch(logout());
    navigate('/home');
  };

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link to="/home" className="logo" aria-label="Petlove home">
          petl<span className="logo__heart" aria-hidden="true">♥</span>ve
        </Link>

        <nav className="nav" aria-label="Main">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `nav__link${isActive ? ' is-active' : ''}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          {user ? (
            <>
              <button type="button" className="link-upper" onClick={() => setConfirmLogout(true)}>
                Log out
              </button>
              <Link to="/profile" className="user-chip">
                <Avatar user={user} />
                <span>{user.name}</span>
              </Link>
            </>
          ) : (
            <>
              <Link to="/login" className="link-upper">Log in</Link>
              <Link to="/register" className="btn btn--cream">Registration</Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="burger"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? '×' : '☰'}
        </button>
      </div>

      {menuOpen && (
        <div className="mobile-menu" id="mobile-menu">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} onClick={closeMenu}>
              {link.label}
            </NavLink>
          ))}
          {user ? (
            <>
              <Link to="/profile" onClick={closeMenu}>Profile</Link>
              <button type="button" onClick={() => setConfirmLogout(true)}>Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={closeMenu}>Log in</Link>
              <Link to="/register" onClick={closeMenu}>Registration</Link>
            </>
          )}
        </div>
      )}

      {confirmLogout && (
        <Modal title="Already leaving?" onClose={() => setConfirmLogout(false)}>
          <p>We are sad to see you go. Are you sure you want to log out?</p>
          <div className="modal__actions">
            <button type="button" className="btn btn--ghost" onClick={() => setConfirmLogout(false)}>Cancel</button>
            <button type="button" className="btn btn--solid" onClick={doLogout}>Yes</button>
          </div>
        </Modal>
      )}
    </header>
  );
}
