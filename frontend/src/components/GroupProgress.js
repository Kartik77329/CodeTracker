import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

function GroupProgress() {
  const { API_URL, user } = useAuth();
  const [group, setGroup] = useState(null);
  const [groupName, setGroupName] = useState('');
  const [groupCode, setGroupCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchGroup();
  }, []);

  const fetchGroup = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/groups/my-group`);
      setGroup(res.data);
    } catch (err) {
      console.error('No group found:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const res = await axios.post(`${API_URL}/api/groups`, { name: groupName });
      setGroup(res.data);
      setGroupName('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create group');
    }
  };

  const handleJoinGroup = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const res = await axios.post(`${API_URL}/api/groups/join`, { code: groupCode });
      setGroup(res.data);
      setGroupCode('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to join group');
    }
  };

  const handleLeaveGroup = async () => {
    if (!window.confirm('Are you sure you want to leave this group?')) return;

    try {
      await axios.post(`${API_URL}/api/groups/leave`);
      setGroup(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to leave group');
    }
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  if (!group) {
    return (
      <div className="container" style={{ maxWidth: '800px' }}>
        <h1 style={{ marginBottom: '24px' }}>Join or Create a Group</h1>

        {error && (
          <div style={{ color: 'var(--color-red-500)', marginBottom: '16px', padding: '12px', background: 'rgba(192, 21, 47, 0.1)', borderRadius: '8px' }}>
            {error}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div className="card">
            <h2 style={{ marginBottom: '16px' }}>Create New Group</h2>
            <form onSubmit={handleCreateGroup}>
              <input
                type="text"
                className="form-control"
                placeholder="Group Name"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                required
              />
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Create Group
              </button>
            </form>
          </div>

          <div className="card">
            <h2 style={{ marginBottom: '16px' }}>Join Existing Group</h2>
            <form onSubmit={handleJoinGroup}>
              <input
                type="text"
                className="form-control"
                placeholder="Group Code"
                value={groupCode}
                onChange={(e) => setGroupCode(e.target.value)}
                required
              />
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Join Group
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1>{group.name}</h1>
        <button className="btn" onClick={handleLeaveGroup} style={{ background: 'var(--color-red-500)', color: 'white' }}>
          Leave Group
        </button>
      </div>

      <div className="card" style={{ marginBottom: '16px' }}>
        <h3 style={{ marginBottom: '8px' }}>Group Code</h3>
        <p style={{ fontSize: '24px', fontWeight: '600', color: 'var(--color-primary)', fontFamily: 'monospace' }}>
          {group.code}
        </p>
        <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
          Share this code with others to invite them to your group
        </p>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '16px' }}>Group Members ({group.members?.length || 0})</h3>
        {group.members && group.members.length > 0 ? (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left' }}>
                <th style={{ padding: '8px' }}>Member</th>
                <th style={{ padding: '8px' }}>Total Hours</th>
                <th style={{ padding: '8px' }}>This Week</th>
              </tr>
            </thead>
            <tbody>
              {group.members.map((member, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '8px' }}>
                    {member.name}
                    {member._id === user._id && <span style={{ color: 'var(--color-text-secondary)', marginLeft: '8px' }}>(You)</span>}
                  </td>
                  <td style={{ padding: '8px' }}>{member.totalHours?.toFixed(1) || 0}h</td>
                  <td style={{ padding: '8px' }}>{member.weekHours?.toFixed(1) || 0}h</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p style={{ color: 'var(--color-text-secondary)' }}>No members yet</p>
        )}
      </div>
    </div>
  );
}

export default GroupProgress;
