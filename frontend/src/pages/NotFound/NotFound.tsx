import { Link } from "react-router-dom";
import styles from './NotFound.module.css';

export function NotFound() {
  return (
    <div className='page'>
      <div className='notfound'>
        <p className='notfound__code' aria-hidden='true'>
          404
        </p>
        <h1 className={`section-title ${styles.notfoundTitle}`}>
          Ooops! This page not found : (
        </h1>
        <Link className={`btn btn--solid ${styles.notfoundLink}`} to='/home'>
          To home page
        </Link>
      </div>
    </div>
  );
}
