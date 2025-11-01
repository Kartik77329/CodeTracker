import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { subscribeUser } from '../pushManager';

function GoalSetting() {
  const { API_URL, user } = useAuth();
  const [dailyHours, setDailyHours] = useState(2);
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchGoal();
  }, []);

  const fetchGoal = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/goals`);
      if (res.data) {
        setDailyHours(res.data.dailyHours || 2);
        setReminderEnabled(res.data.reminderEnabled || false);
      }
    } catch (err) {
      console.error('Failed to fetch goal:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess('');
    setError('');

    try {
      await axios.post(`${API_URL}/api/goals`, {
        dailyHours,
        reminderEnabled
      });
      setSuccess('Goal updated successfully!');

      // Enable push notifications if reminders are enabled
      if (reminderEnabled && 'serviceWorker' in navigator && 'PushManager' in window) {
        try {
          await subscribeUser(API_URL);
        } catch (pushError) {
          console.error('Failed to enable push notifications:', pushError);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update goal');
    }
  };

  return (
    <div className="container" style={{ maxWidth: '600px' }}>
      <h1 style={{ marginBottom: '24px' }}>Set Your Coding Goal</h1>

      <div className="card">
        {success && (
          <div style={{ color: 'var(--color-teal-500)', marginBottom: '16px', padding: '12px', background: 'rgba(33, 128, 141, 0.1)', borderRadius: '8px' }}>
            {success}
          </div>
        )}
        {error && (
          <div style={{ color: 'var(--color-red-500)', marginBottom: '16px', padding: '12px', background: 'rgba(192, 21, 47, 0.1)', borderRadius: '8px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
              Daily Coding Goal (hours)
            </label>
            <input
              type="number"
              className="form-control"
              value={dailyHours}
              onChange={(e) => setDailyHours(Number(e.target.value))}
              min="0.5"
              max="24"
              step="0.5"
              required
            />
            <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
              Current goal: {dailyHours} hours per day
            </p>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={reminderEnabled}
                onChange={(e) => setReminderEnabled(e.target.checked)}
                style={{ marginRight: '8px', width: '18px', height: '18px' }}
              />
              <span>Enable daily reminders</span>
            </label>
            <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)', marginTop: '4px', marginLeft: '26px' }}>
              Receive notifications when you haven't met your daily goal
            </p>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            Save Goal
          </button>
        </form>
      </div>

      <div className="card" style={{ marginTop: '16px' }}>
        <h3 style={{ marginBottom: '16px' }}>Goal Tips</h3>
        <ul style={{ paddingLeft: '20px', lineHeight: '1.8' }}>
          <li>Start with realistic goals (1-2 hours daily)</li>
          <li>Gradually increase as you build consistency</li>
          <li>Quality over quantity - focused coding is better than long, distracted sessions</li>
          <li>Use reminders to stay on track, especially when starting out</li>
        </ul>
      </div>
    </div>
  );
}

export default GoalSetting;
