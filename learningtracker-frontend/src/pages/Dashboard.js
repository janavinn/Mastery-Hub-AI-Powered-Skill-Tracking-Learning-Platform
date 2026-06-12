import React, { useEffect, useMemo, useState } from 'react';
import { getUserDisplayName, useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import apiService from '../api/apiService';

/**
 * Modern Dashboard Page
 * Redesigned to match the "Mastery Hub" white/purple aesthetic.
 */
function Dashboard() {
    const [data, setData] = useState({
        skills: [],
        userStats: { points: 0, streak: 0, rank: 'Intern 🎓' },
        loading: true
    });
    const { user } = useAuth();
    const { showToast } = useToast();
    const displayName = getUserDisplayName(user) || 'Learner';

    useEffect(() => {
        let isMounted = true;
        async function fetchDashboardData() {
            try {
                const [skills, stats] = await Promise.all([
                    apiService.get('/skills'),
                    apiService.get('/auth/me')
                ]);

                if (isMounted) {
                    setData({
                        skills: Array.isArray(skills) ? skills : [],
                        userStats: stats,
                        loading: false
                    });
                }
            } catch (err) {
                if (isMounted) {
                    showToast('Sync failed. Showing cached data.', 'error');
                    setData(prev => ({ ...prev, loading: false }));
                }
            }
        }
        fetchDashboardData();
        return () => { isMounted = false; };
    }, [showToast]);

    const mastery = useMemo(() => {
        const total = data.skills.length;
        const avg = total ? Math.round(data.skills.reduce((sum, s) => sum + (s.percentage || 0), 0) / total) : 0;
        return { total, avg };
    }, [data.skills]);

    return (
        <div className="dashboard-page" style={{ paddingBottom: '40px' }}>
            {/* Hero Section - Matching Skills Page Style */}
            <section className="skills-hero">
                <div className="hero-content">
                    <span className="level-up-badge">Overview 📊</span>
                    <h1>Welcome back, <br/>{displayName}.</h1>
                    <p className="hero-description">
                        Your learning journey is progressing well. Keep maintaining your streak to reach the next rank!
                    </p>
                    <div className="hero-buttons">
                        <div className="stat-bubble" style={{ position: 'relative', right: '0', animation: 'none', boxShadow: 'none', border: '1px solid #e2e8f0' }}>
                            <span style={{ fontSize: '1.2rem' }}>🔥</span>
                            <div>
                                <div style={{ fontWeight: '800' }}>{data.userStats.streak} Days</div>
                                <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Current Streak</div>
                            </div>
                        </div>
                        <div className="stat-bubble" style={{ position: 'relative', right: '0', animation: 'none', boxShadow: 'none', border: '1px solid #e2e8f0' }}>
                            <span style={{ fontSize: '1.2rem' }}>💎</span>
                            <div>
                                <div style={{ fontWeight: '800' }}>{data.userStats.points} XP</div>
                                <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Total Points</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="hero-illustration">
                    <img src="https://img.freepik.com/free-vector/awards-concept-illustration_114360-3162.jpg"
                         alt="Dashboard Illustration"
                         style={{ width: '320px', height: 'auto', borderRadius: '24px' }} />
                </div>

                <div className="hero-stats">
                    <div className="stat-bubble">
                        <span style={{ fontSize: '1.5rem' }}>👑</span>
                        <div>
                            <div style={{ fontWeight: '800', fontSize: '1.1rem' }}>{data.userStats.rank}</div>
                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Mastery Rank</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Main Content Grid */}
            <div className="skills-grid">
                {/* Stats Summary */}
                <article className="card">
                    <div className="card-header">
                        <div className="icon-box">⭐</div>
                        <div>
                            <h2>Mastery Level</h2>
                            <p>Average progress across all roadmaps.</p>
                        </div>
                    </div>

                    <div style={{ textAlign: 'center', padding: '20px 0' }}>
                        <div style={{ fontSize: '3.5rem', fontWeight: '800', color: '#6366f1' }}>{mastery.avg}%</div>
                        <div className="progress-mini" style={{ width: '100%', height: '12px', marginTop: '10px' }}>
                            <div className="progress-mini-fill" style={{ width: `${mastery.avg}%` }}></div>
                        </div>
                    </div>

                    <div style={{ marginTop: '24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                        <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '12px', textAlign: 'center' }}>
                            <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Skills</div>
                            <div style={{ fontWeight: '700' }}>{mastery.total}</div>
                        </div>
                        <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '12px', textAlign: 'center' }}>
                            <div style={{ color: '#64748b', fontSize: '0.75rem' }}>XP Points</div>
                            <div style={{ fontWeight: '700' }}>{data.userStats.points}</div>
                        </div>
                    </div>
                </article>

                {/* Skill List */}
                <article className="card">
                    <div className="card-header">
                        <div className="icon-box">🚀</div>
                        <div>
                            <h2>Active Roadmaps</h2>
                            <p>Your current learning progress.</p>
                        </div>
                    </div>

                    <div className="roadmap-list">
                        {data.skills.length > 0 ? (
                            data.skills.map(skill => (
                                <div key={skill.id} className="roadmap-item">
                                    <div className="skill-icon">
                                        {skill.percentage === 100 ? '🏅' : '📖'}
                                    </div>
                                    <div className="roadmap-info">
                                        <h3>{skill.name}</h3>
                                        <div className="progress-mini">
                                            <div className="progress-mini-fill" style={{ width: `${skill.percentage}%` }}></div>
                                        </div>
                                    </div>
                                    <div style={{ fontWeight: '700', color: '#6366f1' }}>{skill.percentage}%</div>
                                </div>
                            ))
                        ) : (
                            <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748b' }}>
                                No roadmaps active yet.
                            </div>
                        )}
                    </div>
                </article>
            </div>

            {/* Badges Section */}
            <section className="why-section" style={{ marginTop: '0' }}>
                <h2 style={{ fontSize: '1.1rem', marginBottom: '24px' }}>Your Achievements</h2>
                <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                    {data.skills.filter(s => s.percentage === 100).length === 0 ? (
                        <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Master a skill to 100% to unlock your first badge! 🏅</p>
                    ) : (
                        data.skills.filter(s => s.percentage === 100).map(s => (
                            <div key={s.id} style={{
                                background: '#f8fafc',
                                padding: '20px',
                                borderRadius: '16px',
                                border: '1px solid #e2e8f0',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '15px',
                                minWidth: '200px'
                            }}>
                                <div style={{ fontSize: '2rem' }}>🏅</div>
                                <div>
                                    <div style={{ fontWeight: '700', fontSize: '0.9rem' }}>{s.name} Master</div>
                                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Roadmap Complete</div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </section>
        </div>
    );
}

export default Dashboard;
