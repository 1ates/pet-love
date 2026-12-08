import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <div className="page">
      <div className="notfound">
        <p className="notfound__code" aria-hidden="true">404</p>
        <h1 className="section-title" style={{ margin: 0 }}>Ooops! This page not found : (</h1>
        <Link className="btn btn--solid" to="/home" style={{ marginTop: 8 }}>To home page</Link>
      </div>
    </div>
  );
}
