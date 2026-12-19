import { NavLink, Route, Routes } from 'react-router-dom';
import Dashboard from './pages/Dashboard.jsx';
import Subscriptions from './pages/Subscriptions.jsx';

function App() {
  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="container navbar-inner">
          <NavLink to="/" className="brand">
            <span className="brand-dot" aria-hidden="true" />
            <span>SubTrack</span>
          </NavLink>
          <nav className="nav-links" aria-label="Main navigation">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Dashboard
            </NavLink>
            <NavLink
              to="/subscriptions"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Subscriptions
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="container main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/subscriptions" element={<Subscriptions />} />
          <Route
            path="*"
            element={
              <div className="empty-state">
                <h2>Page not found</h2>
                <p>Use the navigation bar to go back to the Dashboard.</p>
              </div>
            }
          />
        </Routes>
      </main>

      <footer className="footer">
        <div className="container">
          <span>SubTrack — Keep tabs on every recurring charge.</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
