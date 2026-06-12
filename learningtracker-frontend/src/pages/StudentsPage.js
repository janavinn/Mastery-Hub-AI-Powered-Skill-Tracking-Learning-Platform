import React, { useEffect, useState } from 'react';
import apiService from '../api/apiService';
import { useToast } from '../context/ToastContext';

function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '' });
  const { showToast } = useToast();

  const loadStudents = async () => {
    try {
      const data = await apiService.get('/students');
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast('Could not load student directory', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadStudents(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiService.post('/students', formData);
      showToast('Student profile created!');
      setFormData({ name: '', email: '' });
      loadStudents();
    } catch (err) {
      showToast('Failed to create student', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="dashboard">
      <section className="dashboard-hero">
        <div className="hero-copy">
          <p className="eyebrow">Users</p>
          <h1>Student Directory</h1>
          <p className="hero-text">Manage student profiles and track their enrollment status.</p>
        </div>
        <div className="hero-panel">
          <div>
            <span className="panel-label">Active Enrollments</span>
            <strong>{loading ? <span className="skeleton" style={{width: '40px', height: '3rem'}}/> : students.length}</strong>
          </div>
        </div>
      </section>

      <section className="content-grid content-grid--single">
        <article className="panel panel--accent">
          <div className="panel-header">
            <div>
              <span className="panel-label">Onboarding</span>
              <h2>Add New Student</h2>
            </div>
          </div>
          <form className="form-card" onSubmit={handleSubmit}>
            <div className="form-field">
              <span>Full Name</span>
              <input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required placeholder="John Doe" />
            </div>
            <div className="form-field">
              <span>Email Address</span>
              <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} required placeholder="john@example.com" />
            </div>
            <button className="form-button" type="submit" disabled={submitting}>
              {submitting ? 'Registering...' : 'Add Student'}
            </button>
          </form>
        </article>

        <article className="panel">
          <div className="panel-header"><div><span className="panel-label">Directory</span><h2>Enrolled Students</h2></div></div>
          <div className="panel-list">
            {loading ? (
              [1, 2].map(i => <div key={i} className="skeleton skeleton-card" style={{height: '80px', marginBottom: '12px'}} />)
            ) : students.length > 0 ? (
              students.map(student => (
                <div className="course-card" key={student.id}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div className="user-avatar" style={{width: '40px', height: '40px'}}>{student.name.charAt(0).toUpperCase()}</div>
                    <div>
                      <h3 style={{fontSize: '1.1rem'}}>{student.name}</h3>
                      <p style={{fontSize: '0.85rem'}}>{student.email}</p>
                    </div>
                  </div>
                  <span className="course-tag">Verified</span>
                </div>
              ))
            ) : (
              <div className="empty-state"><h3>No Records</h3><p>Student directory is currently empty.</p></div>
            )}
          </div>
        </article>
      </section>
    </main>
  );
}

export default StudentsPage;
