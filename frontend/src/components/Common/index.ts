export { default as Button } from './Button/Button';
export { default as Input } from './Input/Input';
export { default as Loader } from './Loader/Loader';
export { default as Modal } from './Modal/Modal';

export const Heart = () => <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>;
export const BinIcon = ({ size = 20 }) => <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>;
export const Field = ({ label, error, children }: any) => (
  <div className="field">
    <label>{label}</label>
    {children}
    {error && <span className="field__error">{error}</span>}
  </div>
);
export const StateMessage = ({ error, children }: any) => (
  <div className="state-message">
    {error ? <span>❌ {error}</span> : children}
  </div>
);
