import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ margin: 0 }}>CodeTrackr</h2>
        <ul className="navbar-nav">
          <li><Link to="/dashboard">Dashboard</Link></li>
          <li><Link to="/goals">Goals</Link></li>
          <li><Link to="/group">Group</Link></li>
          <li><Link to="/leaderboard">Leaderboard</Link></li>
          <li style={{ marginLeft: '20px' }}>
            <span style={{ marginRight: '10px' }}>Hi, {user?.name}</span>
            <button className="btn btn-primary" onClick={handleLogout}>Logout</button>
          </li>
        </ul>
      </div>
    </nav>
  );
}

export default Navbar;
