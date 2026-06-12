import React, { useEffect, useState } from 'react';
import apiService from '../api/apiService';
import { useToast } from '../context/ToastContext';

function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState(null);
  const [formData, setFormData] = useState({
    coursename: '',
    courseduration: '',
  });
  const { showToast } = useToast();

  const loadCourses = async () => {
    try {
      const data = await apiService.get('/courses');
      setCourses(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast('Could not load courses.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const resetForm = () => {
    setFormData({ coursename: '', courseduration: '' });
    setEditingCourseId(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingCourseId) {
        await apiService.put(`/courses/${editingCourseId}`, formData);
        showToast('Course updated successfully!');
      } else {
        await apiService.post('/courses', formData);
        showToast('New course added!');
      }
      resetForm();
      loadCourses();
    } catch (err) {
      showToast(err.message || 'Operation failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;
    try {
      await apiService.delete(`/courses/${id}`);
      showToast('Course deleted');
      loadCourses();
    } catch (err) {
      showToast('Failed to delete course', 'error');
    }
  };

  return (
    <main className="dashboard">
      <section className="dashboard-hero">
        <div className="hero-copy">
          <p className="eyebrow">Inventory</p>
          <h1>Courses</h1>
          <p className="hero-text">Manage your learning curriculum and track durations.</p>
        </div>
        <div className="hero-panel">
          <div>
            <span className="panel-label">Total Catalog</span>
            <strong>{loading ? <span className="skeleton" style={{width: '40px', height: '3rem'}}/> : courses.length}</strong>
          </div>
        </div>
      </section>

      <section className="content-grid content-grid--single">
        <article className="panel panel--accent">
          <div className="panel-header">
            <div>
              <span className="panel-label">Editor</span>
              <h2>{editingCourseId ? 'Edit Course' : 'Create Course'}</h2>
            </div>
          </div>
          <form className="form-card" onSubmit={handleSubmit}>
            <div className="form-field">
              <span>Course Name</span>
              <input name="coursename" value={formData.coursename} onChange={handleChange} required />
            </div>
            <div className="form-field">
              <span>Duration (Days)</span>
              <input type="number" name="courseduration" value={formData.courseduration} onChange={handleChange} required />
            </div>
            <button className="form-button" type="submit" disabled={submitting}>
              {submitting ? 'Processing...' : editingCourseId ? 'Update' : 'Add Course'}
            </button>
            {editingCourseId && <button className="form-button form-button--secondary" onClick={resetForm}>Cancel</button>}
          </form>
        </article>

        <article className="panel">
          <div className="panel-header">
            <div>
              <span className="panel-label">Records</span>
              <h2>Database</h2>
            </div>
          </div>
          <div className="course-list">
            {loading ? (
              [1, 2, 3].map(i => <div key={i} className="skeleton skeleton-card" style={{height: '70px', marginBottom: '12px'}} />)
            ) : courses.length > 0 ? (
              courses.map(course => (
                <div className="course-card" key={course.id}>
                  <div>
                    <h3>{course.coursename}</h3>
                    <p>{course.courseduration} Days</p>
                  </div>
                  <div className="item-actions">
                    <button className="item-action" onClick={() => {
                      setEditingCourseId(course.id);
                      setFormData({ coursename: course.coursename, courseduration: course.courseduration });
                    }}>Edit</button>
                    <button className="item-action item-action--danger" onClick={() => handleDelete(course.id)}>Delete</button>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state"><h3>Empty Catalog</h3><p>No courses found in database.</p></div>
            )}
          </div>
        </article>
      </section>
    </main>
  );
}

export default CoursesPage;
