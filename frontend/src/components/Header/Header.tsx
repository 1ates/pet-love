import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout, type AppDispatch, type RootState } from "../../store";
import { CloseIcon, MenuIcon, Modal } from "../Common";
import styles from "./Header.module.css";

const links = [
  { to: "/news", label: "News" },
  { to: "/notices", label: "Find pet" },
  { to: "/friends", label: "Our friends" },
];

function Avatar({ user }: { user: { name: string; avatar?: string | null } }) {
  if (user.avatar) return <img src={user.avatar} alt='' className={styles.userChipImg} />;
  return (
    <span className={styles.avatar} aria-hidden='true'>
      {user.name.slice(0, 1).toUpperCase()}
    </span>
  );
}

/**
 * hero: rendered white-on-brand inside the Home hero card — no page background,
 * nav pills outlined in white, white user chip.
 */
export function Header({ hero = false }: { hero?: boolean }) {
  const [drawer, setDrawer] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const user = useSelector((state: RootState) => state.auth.user);
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setDrawer(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!drawer) return;
    const panel = drawerRef.current;
    if (!panel) return;
    const focusableSelector =
      'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';
    const focusable = Array.from(panel.querySelectorAll<HTMLElement>(focusableSelector));
    (focusable[0] ?? panel).focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setDrawer(false);
        return;
      }
      if (event.key !== "Tab") return;

      const controls = Array.from(panel.querySelectorAll<HTMLElement>(focusableSelector));
      if (controls.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !panel.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
      if (menuButtonRef.current?.isConnected) menuButtonRef.current.focus();
    };
  }, [drawer]);

  const doLogout = () => {
    setConfirmLogout(false);
    dispatch(logout());
    navigate("/home");
  };

  return (
    <header className={`${styles.siteHeader}${hero ? " " + styles.siteHeaderHero : ""}`}>
      <div className={hero ? styles.siteHeaderInner : "container " + styles.siteHeaderInner}>
        <Link to='/home' className={styles.logo}>
          petl
          <span className={styles.logoHeart} aria-hidden='true'>
            ♥
          </span>
          ve
        </Link>

        <nav className={styles.nav} aria-label='Main'>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => `nav__link ${isActive ? styles.nav__linkActive : ""}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.headerActions}>
          {user ? (
            <>
              <button type='button' className={styles.linkUpper} onClick={() => setConfirmLogout(true)}>
                Log out
              </button>
              <Link to='/profile' className={styles.userChip}>
                <Avatar user={user} />
                <span>{user.name}</span>
              </Link>
            </>
          ) : (
            <>
              <Link to='/login' className={styles.linkUpper}>
                Log in
              </Link>
              <Link to='/register' className={styles.pill}>
                Registration
              </Link>
            </>
          )}
        </div>

        <div className={styles.headerTools}>
          {user ? (
            <Link to='/profile' className={styles.userChip} aria-label={`Profile of ${user.name}`}>
              <Avatar user={user} />
            </Link>
          ) : null}
          <button
            type='button'
            className={styles.iconAction}
            ref={menuButtonRef}
            aria-label='Open menu'
            aria-expanded={drawer}
            aria-controls='site-drawer'
            onClick={() => setDrawer(true)}
          >
            <MenuIcon />
          </button>
        </div>
      </div>

      {drawer ? (
        <>
          <div className={styles.drawerScrim} onClick={() => setDrawer(false)} aria-hidden='true' />
          <aside
            className={styles.drawer}
            id='site-drawer'
            ref={drawerRef}
            role='dialog'
            aria-modal='true'
            aria-label='Menu'
            tabIndex={-1}
          >
            <div className={styles.drawerHead}>
              <span className={styles.logo}>
                petl
                <span className={styles.logoHeart} aria-hidden='true'>
                  ♥
                </span>
                ve
              </span>
              <button
                type='button'
                className={styles.drawerClose}
                onClick={() => setDrawer(false)}
                aria-label='Close menu'
              >
                <CloseIcon size={20} />
              </button>
            </div>
            <div className={styles.drawerMenu}>
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) => `drawer__link ${isActive ? styles.drawerLinkActive : ""}`}
                >
                  {link.label}
                </NavLink>
              ))}
            </div>
            <div className={styles.drawerBtns}>
              {user ? (
                <>
                  <Link to='/profile' className={styles.drawerBtn}>
                    Profile
                  </Link>
                  <button
                    type='button'
                    className={`${styles.drawerBtn} ${styles.drawerBtnSolid}`}
                    onClick={() => setConfirmLogout(true)}
                  >
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link to='/login' className={styles.drawerBtn}>
                    Log in
                  </Link>
                  <Link to='/register' className={`${styles.drawerBtn} ${styles.drawerBtnSolid}`}>
                    Registration
                  </Link>
                </>
              )}
            </div>
          </aside>
        </>
      ) : null}

      {confirmLogout ? (
        <Modal title='Already leaving?' onClose={() => setConfirmLogout(false)}>
          <p className={styles.modalText}>We are sad to see you go. Are you sure you want to log out?</p>
          <div className={styles.modalActions + " " + styles.modalActionsRow}>
            <button
              type='button'
              className={styles.btn + " " + styles.btnGhost}
              onClick={() => setConfirmLogout(false)}
            >
              Cancel
            </button>
            <button type='button' className={`${styles.btn} ${styles.btnSolid}`} onClick={doLogout}>
              Yes
            </button>
          </div>
        </Modal>
      ) : null}
    </header>
  );
}
