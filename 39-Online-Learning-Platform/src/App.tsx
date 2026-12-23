import React, { useState, useEffect } from 'react';
import './App.css';

// LocalStorage keys
const LS_KEY = 'olp-data';

function getLS() {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || '{"courses":[],"enrollments":[],"users":{}}'); } catch { return {courses: [], enrollments: [], users: {}}; }
}
function setLS(data: any) { localStorage.setItem(LS_KEY, JSON.stringify(data)); }

function App() {
  const [data, setData] = useState(getLS);
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [users, setUsers] = useState({});
  const [newCourse, setNewCourse] = useState<string>('');
  const [newLesson, setNewLesson] = useState<string>('');
  const [newQuiz, setNewQuiz] = useState<string>('');
  const [enrollCourse, setEnrollCourse] = useState<string>('');
  const [search, setSearch] = useState<string>('');
  const [view, setView] = useState<'browse' | 'course' | 'my-courses' | 'instructor'>('browse');

  useEffect(() => {
    const d = getLS();
    setCourses(d.courses);
    setEnrollments(d.enrollments);
    setUsers(d.users);
  }, []);

  useEffect(() => {
    setLS({ courses, enrollments, users });
  }, [courses, enrollments, users]);

  // Computed
  const myEnrollments = enrollments.filter((e: any) => e.userId === data().users.currentUserId || 'currentUser');
  const myCourses = myEnrollments.map((e: any) => courses.find((c: any) => c.id === e.courseId));

  const filterCourses = courses.filter((c: any) =>
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    (c.instructor && c.instructor.toLowerCase().includes(search.toLowerCase()))
  );

  const addCourse = () => {
    if (!newCourse.trim()) return;
    const id = `c-${Date.now()}`;
    setCourses(prev => [...prev, { id, title: newCourse, instructor: 'Instructor', lessons: [] }]);
    setNewCourse('');
    setLS({ courses, enrollments, users });
  };

  const addLesson = (courseId: string) => {
    const course = courses.find(c => c.id === courseId);
    if (!course) return;
    const id = `l-${Date.now()}`;
    course.lessons = course.lessons || [];
    course.lessons.push({ id, title: newLesson, videoUrl: '', completed: false });
    setLS({ courses, enrollments, users });
    setNewLesson('');
  };

  const toggleLesson = (courseId: string, lessonId: string) => {
    setLS({
      courses: courses.map(c =>
        c.id === courseId
          ? { ...c, lessons: c.lessons?.map((l: any) => l.id === lessonId ? { ...l, completed: !l.completed } : l) }
          : c
      )
    });
  };

  const addQuiz = (courseId: string) => {
    const course = courses.find(c => c.id === courseId);
    if (!course) return;
    const id = `q-${Date.now()}`;
    course.quizzes = course.quizzes || [];
    course.quizzes.push({ id, title: newQuiz, questions: [], attempts: 0, passing: false });
    setLS({ courses, enrollments, users });
    setNewQuiz('');
  };

  const enrollInCourse = () => {
    if (!enrollCourse.trim()) return;
    const course = courses.find(c => c.title.toLowerCase().includes(enrollCourse.toLowerCase()));
    if (!course) return alert('Course not found');
    const userId = data().users.currentUserId || 'user-' + Date.now();
    const exists = enrollments.some((e: any) => e.courseId === course.id && e.userId === userId);
    if (!exists) {
      setEnrollments(prev => [...prev, { id: `e-${Date.now()}`, courseId: course.id, userId, enrolledAt: new Date().toISOString(), progress: 0, score: null }]);
    }
    setLS({ courses, enrollments, users });
    setEnrollCourse('');
  };

  const takeQuiz = (courseId: string, quizId: string) => {
    const course = courses.find(c => c.id === courseId);
    if (!course || !course.quizzes) return;
    const quiz = course.quizzes.find(q => q.id === quizId);
    if (!quiz) return;
    // Simple quiz: 3 random questions, user picks answer
    const q = { id: quiz.id, title: quiz.title, questions: quiz.questions || [{ id: 'q1', text: 'Sample question?', options: ['A', 'B', 'C', 'D'], answer: 'A' }] };
    const answers: string[] = [];
    // Simulate user answering first question correctly for demo
    if (q.questions[0]) answers.push(q.questions[0].answer);
    const correct = answers.every((a: string, i: number) => a === q.questions![i]?.answer);
    setLS({
      courses: courses.map(c =>
        c.id === courseId
          ? { ...c, quizzes: c.quizzes?.map((q: any) => q.id === quizId ? { ...q, attempts: (q.attempts || 0) + 1, passing: correct } : q) }
          : c
      )
    });
  };

  return (
    <div className="app" style={{minHeight: '100vh'}}>
      <header style={{padding: '1rem 0', background: '#f8f9fa', marginBottom: '1rem'}}>
        <div style={{maxWidth: '900px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <h1>📚 Online Learning Platform</h1>
          <div style={{display: 'flex', gap: '1rem'}}>
            <button onClick={() => setView('browse')}>{view === 'browse' ? 'Browse' : 'Browse'}</button>
            {view !== 'instructor' && <button onClick={() => setView('instructor')}>Instructor</button>}
            {view !== 'my-courses' && <button onClick={() => setView('my-courses')}>My Courses</button>}
          </div>
        </div>
        </header>

        {view === 'browse' && (
          <section style={{marginBottom: '2rem'}}>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search courses..."
              style={{padding: '6px 12px', fontSize: '0.9rem'}}
            />
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill', gap: '1rem'}}>
              {filterCourses.map((c: any) => (
                <div
                  key={c.id}
                  style={{
                    border: '1px solid #ddd', borderRadius: '4px', padding: '1rem', background: '#fff',
                    cursor: 'pointer'
                  }}
                  onClick={() => setView('course', c.id)}
                >
                  <h3>{c.title}</h3>
                  <p>Instructor: {c.instructor}</p>
                  <p>Lessons: {c.lessons?.length || 0}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {view === 'my-courses' && (
          <section>
            <h3>My Courses</h3>
            {myCourses.length === 0 ? <p>No courses enrolled. Browse and enroll above.</p> : myCourses.map((c: any) => (
              <div key={c.id} style={{marginBottom: '1rem', padding: '1rem', background: '#f8f9fa', borderRadius: '4px'}}>
                <h3>{c.title}</h3>
                {c.lessons && c.lessons.length > 0 && (
                  <div>
                    {c.lessons.map((l: any, li: number) => (
                      <div key={li} style={{marginBottom: '0.5rem'}}>
                        <input
                          type="checkbox"
                          checked={l.completed}
                          onChange={() => toggleLesson(c.id, l.id)}
                          style={{marginRight: '0.5rem'}}
                        /> Completed
                        <span>{l.title}</span>
                      </div>
                    ))}
                  </div>
                )}
                <p>Progress: {((myEnrollments.filter((e: any) => e.courseId === c.id)[0]?.progress || 0) / Math.max(c.lessons?.length || 1, 1) * 100).toFixed(0)}%</p>
                <button style={{float: 'right', background: '#007bff', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '3px'}}>Enroll Again</button>
              </div>
            ))}
          </section>
        )}

        {view === 'course' && selectedCourseId && (
          <section style={{marginBottom: '2rem'}}>
            <h2>{selectedCourseTitle}</h2>
            {/* Lessons */}
            {selectedLessons && selectedLessons.length > 0 ? (
              <div>
                {selectedLessons.map((l: any, li: number) => (
                  <div key={li} style={{marginBottom: '0.5rem'}}>
                    <input
                      type="checkbox"
                      checked={l.completed}
                      onChange={() => toggleLesson(selectedCourseId, l.id)}
                      style={{marginRight: '0.5rem'}}
                    /> Completed
                    <span>{l.title}</span>
                  </div>
                ))}
              </div>
            ) : <p>No lessons yet.</p>}

            {/* Add Lesson */}
            <div style={{margin: '1rem 0', padding: '0.5rem', background: '#e9ecef', borderRadius: '3px'}}>
              <input
                type="text"
                value={newLesson}
                onChange={e => setNewLesson(e.target.value)}
                placeholder="Add new lesson..."
                style={{width: '60%', padding: '4px', fontSize: '0.8rem'}}
              />
              <button onClick={() => addLesson(selectedCourseId)} style={{padding: '4px 8px', fontSize: '0.8rem'}}>Add</button>
            </div>

            {/* Quizzes */}
            {selectedQuizzes && selectedQuizzes.length > 0 ? (
              <div>
                {selectedQuizzes.map((q: any, qi: number) => (
                  <div key={qi} style={{marginBottom: '1rem', padding: '0.5rem', background: '#e9ecef', borderRadius: '3px'}}>
                    <h4>{q.title}</h4>
                    {q.questions && q.questions.length > 0 && (
                      <div>
                        {q.questions.map((qn: any, qi2: number) => (
                          <div key={qi2} style={{marginBottom: '0.5rem'}}>
                            <strong>{qn.text}</strong>
                            {qn.options && qn.options.length > 0 && (
                              <div>
                                {qn.options.map((opt: string, oi: number) => (
                                  <label key={oi} style={{display: 'block', margin: '2px 0'}}>
                                    <input type="radio" name={`quiz-${q.id}-${qi2}`} value={opt} />
                                    {opt}
                                  </label>
                                ))}
                              </div>
                            )}
                            <button
                              onClick={() => takeQuiz(selectedCourseId, q.id)}
                              style={{marginTop: '0.5rem', background: '#28a745', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '3px', fontSize: '0.75rem'}}
                            >
                              Submit Quiz
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    <p>
                      Attempts: {quiz.attempts || 0} | Passing: {quiz.passing ? 'Yes' : 'No'}
                    </p>
                  </div>
                ))}
              </div>
            ) : <p>No quizzes yet.</p>}

            {/* Add Quiz */}
            <div style={{margin: '1rem 0', padding: '0.5rem', background: '#e9ecef', borderRadius: '3px'}}>
              <input
                type="text"
                value={newQuiz}
                onChange={e => setNewQuiz(e.target.value)}
                placeholder="Add new quiz..."
                style={{width: '60%', padding: '4px', fontSize: '0.8rem'}}
              />
              <button onClick={() => addQuiz(selectedCourseId)} style={{padding: '4px 8px', fontSize: '0.8rem'}}>Add Quiz</button>
            </div>
          </section>
        )}

        {view === 'instructor' && (
          <section>
            <h3>Instructor Tools</h3>
            <div style={{marginBottom: '1rem'}}>
              <input
                type="text"
                value={newCourse}
                onChange={e => setNewCourse(e.target.value)}
                placeholder="New course title..."
                style={{width: '50%', padding: '6px', fontSize: '0.9rem'}}
              />
              <button onClick={addCourse} style={{padding: '6px 12px', fontSize: '0.9rem'}}>Create Course</button>
            </div>
            {courses.length > 0 && courses.map((c: any) => (
              <div key={c.id} style={{marginBottom: '1rem', padding: '0.5rem', background: '#f8f9fa', borderRadius: '3px'}}>
                <strong>{c.title}</strong> ({c.lessons?.length || 0} lessons, {c.quizzes?.length || 0} quizzes)
                <button style={{float: 'right', background: '#6c757d', color: 'white', border: 'none', padding: '3px 6px', borderRadius: '3px', fontSize: '0.75rem'}}>Manage</button>
              </div>
            ))}
          </section>
        )}
    </div>
  );
}

export default App;
