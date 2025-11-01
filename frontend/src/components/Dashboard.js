import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement } from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement);

function Dashboard() {
  const { API_URL, user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [period, setPeriod] = useState('week');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  const fetchAnalytics = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/analytics/report?period=${period}`);
      setAnalytics(res.data);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="container">Loading analytics...</div>;
  }

  if (!analytics) {
    return <div className="container">No data available yet. Start coding!</div>;
  }

  const dailyData = {
    labels: analytics.dailyBreakdown?.map(d => d.date) || [],
    datasets: [{
      label: 'Coding Hours',
      data: analytics.dailyBreakdown?.map(d => d.hours) || [],
      backgroundColor: 'rgba(33, 128, 141, 0.6)',
      borderColor: 'rgba(33, 128, 141, 1)',
      borderWidth: 1
    }]
  };

  const languageData = {
    labels: analytics.languageBreakdown?.map(l => l.language) || [],
    datasets: [{
      label: 'Hours by Language',
      data: analytics.languageBreakdown?.map(l => l.hours) || [],
      backgroundColor: [
        'rgba(33, 128, 141, 0.8)',
        'rgba(50, 184, 198, 0.8)',
        'rgba(45, 166, 178, 0.8)',
        'rgba(29, 116, 128, 0.8)',
        'rgba(26, 104, 115, 0.8)'
      ]
    }]
  };

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1>Dashboard</h1>
        <select className="form-control" style={{ width: '200px', marginBottom: 0 }} value={period} onChange={(e) => setPeriod(e.target.value)}>
          <option value="day">Today</option>
          <option value="week">This Week</option>
          <option value="month">This Month</option>
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div className="card">
          <h3 style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Total Coding Time</h3>
          <p style={{ fontSize: '32px', fontWeight: '600', color: 'var(--color-primary)' }}>
            {analytics.totalHours?.toFixed(1) || 0}h
          </p>
        </div>
        <div className="card">
          <h3 style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Languages Used</h3>
          <p style={{ fontSize: '32px', fontWeight: '600' }}>
            {analytics.languageBreakdown?.length || 0}
          </p>
        </div>
        <div className="card">
          <h3 style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginBottom: '8px' }}>Daily Goal Progress</h3>
          <p style={{ fontSize: '32px', fontWeight: '600', color: analytics.goalProgress >= 100 ? 'var(--color-teal-500)' : 'var(--color-text)' }}>
            {analytics.goalProgress?.toFixed(0) || 0}%
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginBottom: '24px' }}>
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>Daily Coding Activity</h3>
          <Line data={dailyData} options={{ responsive: true, maintainAspectRatio: true }} />
        </div>
        <div className="card">
          <h3 style={{ marginBottom: '16px' }}>Languages</h3>
          <Pie data={languageData} options={{ responsive: true, maintainAspectRatio: true }} />
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>Recent Activity</h3>
        {analytics.recentLogs && analytics.recentLogs.length > 0 ? (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left' }}>
                <th style={{ padding: '8px' }}>Date</th>
                <th style={{ padding: '8px' }}>Language</th>
                <th style={{ padding: '8px' }}>Duration</th>
              </tr>
            </thead>
            <tbody>
              {analytics.recentLogs.map((log, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '8px' }}>{new Date(log.timestamp).toLocaleString()}</td>
                  <td style={{ padding: '8px' }}>{log.language}</td>
                  <td style={{ padding: '8px' }}>{log.duration} min</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p style={{ color: 'var(--color-text-secondary)' }}>No recent activity</p>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
