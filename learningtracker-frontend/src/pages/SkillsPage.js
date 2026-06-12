import React, { useEffect, useState } from 'react';
import apiService from '../api/apiService';
import { useToast } from '../context/ToastContext';

function SkillsPage() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedSkillId, setExpandedSkillId] = useState(null);
  const [topics, setTopics] = useState({});
  const [newSkillName, setNewSkillName] = useState('');
  const [userStats, setUserStats] = useState({ points: 0, rank: 'Intern' });
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const { showToast } = useToast();

  const loadData = async () => {
    try {
      const [skillsData, statsData] = await Promise.all([
        apiService.get('/skills'),
        apiService.get('/auth/me')
      ]);
      setSkills(Array.isArray(skillsData) ? skillsData : []);
      setUserStats(statsData);
    } catch (err) { showToast('Sync error', 'error'); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const fetchTopics = async (skillId) => {
    try {
      const data = await apiService.get(`/skills/${skillId}/topics`);
      setTopics(prev => ({ ...prev, [skillId]: data }));
    } catch (err) { showToast('Failed to load topics', 'error'); }
  };

  const handleToggle = (skillId) => {
    if (expandedSkillId === skillId) setExpandedSkillId(null);
    else { setExpandedSkillId(skillId); fetchTopics(skillId); }
  };

  const handleCreateSkill = async (e) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    setIsGenerating(true);
    showToast(`AI Generating Roadmap for ${newSkillName}... 🤖`, 'success');
    try {
      const saved = await apiService.post('/skills', { name: newSkillName.trim(), percentage: 0 });
      setNewSkillName('');
      await loadData();
      setExpandedSkillId(saved.id);
      await fetchTopics(saved.id);
      showToast(`Roadmap generated with AI Quizzes!`, 'success');
    } catch (err) { showToast('Failed to generate', 'error'); }
    finally { setIsGenerating(false); }
  };

  const startQuiz = (topic, skillId) => {
    setActiveQuiz({
        topicId: topic.id,
        skillId,
        questions: topic.questions && topic.questions.length > 0 ? topic.questions : [{ text: `Ready to master ${topic.title}?`, optionA: 'Yes', correctOption: 'A' }],
        currentIdx: 0,
        userAnswers: []
    });
  };

  const submitQuizAnswer = (option) => {
    const isLast = activeQuiz.currentIdx === activeQuiz.questions.length - 1;
    const newAnswers = [...activeQuiz.userAnswers, option];
    if (isLast) {
      const correct = activeQuiz.questions.filter((q, i) => q.correctOption === newAnswers[i]).length;
      if (correct === activeQuiz.questions.length) {
          handleComplete(activeQuiz.skillId, activeQuiz.topicId);
      } else {
          showToast(`Test Failed (${correct}/${activeQuiz.questions.length}). Try again!`, 'error');
      }
      setActiveQuiz(null);
    } else {
      setActiveQuiz(prev => ({ ...prev, currentIdx: prev.currentIdx + 1, userAnswers: newAnswers }));
    }
  };

  const handleComplete = async (skillId, topicId) => {
    try {
      await apiService.put(`/topics/${topicId}/complete`);
      showToast('Mastered! +50 XP 💎');
      fetchTopics(skillId);
      loadData();
    } catch (err) { showToast('Sync failed', 'error'); }
  };

  return (
    <div className="skills-page">
      {activeQuiz && (
        <div className="quiz-overlay" style={{position:'fixed', top:0, left:0, width:'100%', height:'100%', backgroundColor:'rgba(24,33,47,0.98)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', backdropFilter:'blur(10px)'}}>
          <div className="card" style={{width:'min(500px, 90%)', padding:'40px', border:'none', boxShadow:'0 25px 50px -12px rgba(0,0,0,0.5)'}}>
            <span className="level-up-badge">Topic Mastery Test</span>
            <h2 style={{fontSize:'1.5rem', margin:'20px 0', color:'#1e1b4b'}}>{activeQuiz.questions[activeQuiz.currentIdx].text}</h2>
            <div style={{display:'grid', gap:'12px'}}>
              {['A', 'B', 'C', 'D'].map(opt => {
                const label = activeQuiz.questions[activeQuiz.currentIdx][`option${opt}`];
                if (!label) return null;
                return <button key={opt} className="btn-secondary" style={{textAlign:'left', padding:'16px', fontSize:'1rem', display:'flex', gap:'12px'}} onClick={() => submitQuizAnswer(opt)}>
                    <b style={{color:'#6366f1'}}>{opt}.</b> {label}
                </button>
              })}
            </div>
            <div style={{marginTop:'20px', display:'flex', justifyContent:'space-between', opacity:0.6, fontSize:'0.8rem'}}>
                <span>Question {activeQuiz.currentIdx + 1} of {activeQuiz.questions.length}</span>
                <button onClick={() => setActiveQuiz(null)} style={{background:'none', border:'none', color:'red', cursor:'pointer'}}>Exit</button>
            </div>
          </div>
        </div>
      )}

      <section className="skills-hero">
        <div className="hero-content">
          <span className="level-up-badge">{userStats.rank}</span>
          <h1>Master Your Path.</h1>
          <p className="hero-description">The AI generates your roadmap and interview questions. Finish topics to unlock the next level.</p>
          <div className="hero-buttons">
            <div className="stat-bubble" style={{position:'relative', right:0, animation:'none', boxShadow:'none', border:'1px solid #e2e8f0'}}>
                <span>🔥</span> <strong>{userStats.streak || 0} Streak</strong>
            </div>
            <div className="stat-bubble" style={{position:'relative', right:0, animation:'none', boxShadow:'none', border:'1px solid #e2e8f0'}}>
                <span>💎</span> <strong>{userStats.points || 0} XP</strong>
            </div>
          </div>
        </div>
        <div className="hero-illustration">
          <img src="https://img.freepik.com/free-vector/learning-concept-illustration_114360-1113.jpg" alt="Mastery" style={{width:'320px', borderRadius:'24px'}} />
        </div>
      </section>

      <div className="skills-grid">
        <article className="card">
          <div className="card-header">
            <div className="icon-box">🤖</div>
            <div><h2>AI Roadmap Generator</h2><p>Tell AI what you want to become.</p></div>
          </div>
          <form onSubmit={handleCreateSkill} style={{marginTop:'20px'}}>
            <input className="form-field" placeholder="e.g. Frontend Engineer, SQL Expert" value={newSkillName} onChange={e => setNewSkillName(e.target.value)} disabled={isGenerating} required />
            <button className="btn-primary" style={{width:'100%', marginTop:'15px', justifyContent:'center'}} disabled={isGenerating}>
                {isGenerating ? "AI is Thinking..." : "Generate Roadmap"}
            </button>
          </form>
        </article>

        <article className="card">
          <div className="card-header">
            <div className="icon-box">📋</div>
            <div><h2>Your Roadmaps</h2><p>Unlock topics sequentially.</p></div>
          </div>
          <div className="roadmap-list">
            {skills.map(skill => {
              const skillTopics = topics[skill.id] || [];
              const completedCount = skillTopics.filter(t => t.completed).length;
              const remainingCount = skillTopics.length - completedCount;

              return (
                <div key={skill.id} style={{marginBottom:'20px'}}>
                  <div className="roadmap-item" style={{cursor:'pointer', border: expandedSkillId === skill.id ? '1px solid #6366f1' : '1px solid #f1f5f9'}} onClick={() => handleToggle(skill.id)}>
                    <div className="skill-icon">{skill.percentage === 100 ? '👑' : '🚀'}</div>
                    <div className="roadmap-info">
                      <h3>{skill.name}</h3>
                      <div className="progress-mini"><div className="progress-mini-fill" style={{width:`${skill.percentage}%`}}></div></div>
                      <span className="mastery-text">{skill.percentage}% Complete • {completedCount} Done • {remainingCount} Left</span>
                    </div>
                  </div>

                  {expandedSkillId === skill.id && (
                    <div style={{padding:'20px', background:'#f8fafc', borderRadius:'0 0 16px 16px', border:'1px solid #e2e8f0', borderTop:'none'}}>
                      <div className="topic-list">
                        {skillTopics.map((topic, index) => {
                          const isLocked = index > 0 && !skillTopics[index-1].completed && !topic.completed;
                          return (
                            <div key={topic.id} style={{
                              display:'flex', justifyContent:'space-between', padding:'15px',
                              background: topic.completed ? '#f0fdf4' : (isLocked ? '#f1f5f9' : 'white'),
                              borderRadius:'12px', marginBottom:'10px', opacity: isLocked ? 0.6 : 1,
                              border: isLocked ? '1px dashed #cbd5e1' : '1px solid #e2e8f0'
                            }}>
                              <div style={{display:'flex', gap:'15px', alignItems:'center', flex: 1}}>
                                <span style={{fontSize:'1.2rem'}}>{topic.completed ? '✅' : (isLocked ? '🔒' : '🎯')}</span>
                                <div>
                                  <div style={{fontWeight:'700', textDecoration: topic.completed ? 'line-through' : 'none', color: isLocked ? '#94a3b8' : '#1e293b'}}>
                                    {topic.title}
                                  </div>
                                  <div style={{fontSize:'0.7rem', color:'#64748b'}}>{topic.description}</div>
                                </div>
                              </div>
                              {!topic.completed && !isLocked && (
                                <button className="btn-primary" style={{padding:'6px 16px', fontSize:'0.85rem'}} onClick={() => startQuiz(topic, skill.id)}>Take Test</button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </article>
      </div>
    </div>
  );
}

export default SkillsPage;
