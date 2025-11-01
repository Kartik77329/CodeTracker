import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function Leaderboard() {
  const { API_URL, user } = useAuth();
  const [leaderboard, setLeaderboard] = useState([]);
  const [period, setPeriod] = useState('week');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, [period]);

  const fetchLeaderboard = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/leaderboard?period=${period}`);
      setLeaderboard(res.data);
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container">Loading leaderboard...</div>;
  }

  const getRankColor = (rank) => {
    if (rank === 1) return '#FFD700';
    if (rank === 2) return '#C0C0C0';
    if (rank === 3) return '#CD7F32';
    return 'var(--color-text-secondary)';
  };

  return (
    <div className="container" style={{ maxWidth: '800px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1>🏆 Leaderboard</h1>
        <select className="form-control" style={{ width: '200px', marginBottom: 0 }} value={period} onChange={(e) => setPeriod(e.target.value)}>
          <option value="day">Today</option>
          <option value="week">This Week</option>
          <option value="month">This Month</option>
          <option value="all">All Time</option>
        </select>
      </div>

      <div className="card">
        {leaderboard.length > 0 ? (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--color-border)', textAlign: 'left' }}>
                <th style={{ padding: '12px', width: '60px' }}>Rank</th>
                <th style={{ padding: '12px' }}>Coder</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Coding Hours</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((entry, idx) => (
                <tr
                  key={idx}
                  style={{
                    borderBottom: '1px solid var(--color-border)',
                    background: entry.userId === user._id ? 'rgba(33, 128, 141, 0.1)' : 'transparent'
                  }}
                >
                  <td style={{ padding: '12px', fontWeight: '600', fontSize: '18px', color: getRankColor(idx + 1) }}>
                    {idx + 1}
                  </td>
                  <td style={{ padding: '12px' }}>
                    {entry.name}
                    {entry.userId === user._id && (
                      <span style={{ marginLeft: '8px', fontSize: '12px', color: 'var(--color-primary)' }}>(You)</span>
                    )}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'right', fontWeight: '600', fontSize: '18px', color: 'var(--color-primary)' }}>
                    {entry.hours.toFixed(1)}h
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p style={{ textAlign: 'center', color: 'var(--color-text-secondary)', padding: '40px' }}>
            No data available yet. Start coding to appear on the leaderboard!
          </p>
        )}
      </div>

      {leaderboard.length > 0 && (
        <div className="card" style={{ marginTop: '16px', textAlign: 'center' }}>
          <p style={{ color: 'var(--color-text-secondary)' }}>
            Keep coding to climb the ranks! 🚀
          </p>
        </div>
      )}
    </div>
  );
}

export default Leaderboard;
