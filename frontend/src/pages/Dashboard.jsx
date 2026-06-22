import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookOpen, TrendingUp, CheckCircle, Clock, AlertCircle, ExternalLink, Target } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import ProgressBar from '../components/ProgressBar'
import axios from 'axios'
import { motion, AnimatePresence } from 'framer-motion'

const Dashboard = () => {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [learningPaths, setLearningPaths] = useState([])
  const [progress, setProgress] = useState([])
  const [selectedPath, setSelectedPath] = useState(null)
  const [loading, setLoading] = useState(true)
  const [aiAnalysis, setAiAnalysis] = useState(null)

  useEffect(() => {
    if (!user) {
      navigate('/auth')
      return
    }
    fetchData()
    
    // Check for stored path from LearningPath page
    const storedPath = localStorage.getItem('currentPath')
    if (storedPath) {
      setSelectedPath(JSON.parse(storedPath))
      localStorage.removeItem('currentPath')
    }
  }, [user, navigate])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [pathsRes, progressRes] = await Promise.all([
        axios.get(`/api/learning-paths/user/${user.id}`),
        axios.get(`/api/progress/user/${user.id}`)
      ])
      setLearningPaths(pathsRes.data)
      setProgress(progressRes.data)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAnalyzeProgress = async (pathData, pathId) => {
    const pathProgress = progress.find(p => p.learning_path_id === pathId);
    const completedTopics = pathProgress ? pathProgress.completed_topics : [];
    const currentPhase = pathProgress ? pathProgress.current_phase || 'beginner' : 'beginner';

    try {
      const response = await axios.post('/api/progress/analyze', {
        completedTopics,
        currentPhase,
        learningPath: pathData
      })
      setAiAnalysis(response.data.progress_analysis)
    } catch (error) {
      console.error('Error analyzing progress:', error)
    }
  }

  const handleToggleTopic = async (topicName, phaseName) => {
    if (!selectedPath || !selectedPath.id) return;
    
    const currentProgress = progress.find(p => p.learning_path_id === selectedPath.id);
    let completedTopics = currentProgress ? [...currentProgress.completed_topics] : [];
    
    const topicId = `${phaseName}-${topicName}`;
    
    if (completedTopics.includes(topicId)) {
      completedTopics = completedTopics.filter(t => t !== topicId);
    } else {
      completedTopics.push(topicId);
    }

    try {
      const response = await axios.post('/api/progress/update', {
        userId: user.id,
        learningPathId: selectedPath.id,
        currentPhase: phaseName,
        completedTopics
      });
      
      setProgress(prev => {
        const existing = prev.find(p => p.learning_path_id === selectedPath.id);
        if (existing) {
          return prev.map(p => p.learning_path_id === selectedPath.id 
            ? { ...p, completed_topics: completedTopics, completion_percentage: response.data.completion_percentage } 
            : p);
        } else {
          return [...prev, { learning_path_id: selectedPath.id, completed_topics: completedTopics, completion_percentage: response.data.completion_percentage }];
        }
      });
    } catch (err) {
      console.error('Error updating progress', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome back, {user?.name || user?.email?.split('@')[0]}!
        </h1>
        <p className="text-gray-600">Track your learning progress and continue your journey</p>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Learning Paths</p>
              <p className="text-3xl font-bold text-gray-900">{learningPaths.length}</p>
            </div>
            <BookOpen className="h-12 w-12 text-primary-600" />
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">In Progress</p>
              <p className="text-3xl font-bold text-gray-900">
                {progress.filter(p => p.completion_percentage > 0 && p.completion_percentage < 100).length}
              </p>
            </div>
            <TrendingUp className="h-12 w-12 text-green-600" />
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Completed</p>
              <p className="text-3xl font-bold text-gray-900">
                {progress.filter(p => p.completion_percentage === 100).length}
              </p>
            </div>
            <CheckCircle className="h-12 w-12 text-blue-600" />
          </div>
        </div>
      </div>

      {/* AI Analysis Section */}
      {aiAnalysis && (
        <div className="card mb-8 bg-gradient-to-r from-primary-50 to-blue-50">
          <div className="flex items-start space-x-4">
            <div className="bg-primary-100 rounded-full p-3">
              <TrendingUp className="h-6 w-6 text-primary-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">AI-Powered Insights</h3>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm text-gray-700">{aiAnalysis.motivational_message}</span>
                </div>
                {aiAnalysis.strengths?.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-900">Strengths:</p>
                    <ul className="list-disc list-inside text-sm text-gray-600">
                      {aiAnalysis.strengths.map((strength, idx) => (
                        <li key={idx}>{strength}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {aiAnalysis.next_steps?.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-900">Next Steps:</p>
                    <ul className="list-disc list-inside text-sm text-gray-600">
                      {aiAnalysis.next_steps.map((step, idx) => (
                        <li key={idx}>{step}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
            <button
              onClick={() => setAiAnalysis(null)}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Learning Paths Section */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Your Learning Paths</h2>
          <button
            onClick={() => navigate('/learning-path')}
            className="btn-primary"
          >
            Create New Path
          </button>
        </div>

        {learningPaths.length === 0 ? (
          <div className="card text-center py-12">
            <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No learning paths yet</h3>
            <p className="text-gray-600 mb-4">Create your first learning path to get started</p>
            <button
              onClick={() => navigate('/learning-path')}
              className="btn-primary"
            >
              Create Learning Path
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {learningPaths.map((path) => {
              const pathProgress = progress.find(p => p.learning_path_id === path.id)
              const completionPercentage = pathProgress?.completion_percentage || 0
              const pathData = { ...JSON.parse(path.path_data), id: path.id }

              return (
                <div key={path.id} className="card hover:shadow-lg transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{path.title}</h3>
                      <p className="text-sm text-gray-600">{path.course} → {path.career_goal}</p>
                    </div>
                    <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-medium capitalize">
                      {path.level}
                    </span>
                  </div>

                  <ProgressBar progress={completionPercentage} label="Progress" />

                  <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center space-x-1">
                      <Clock className="h-4 w-4" />
                      <span>Created {new Date(path.created_at).toLocaleDateString()}</span>
                    </div>
                    {completionPercentage === 100 ? (
                      <div className="flex items-center space-x-1 text-green-600">
                        <CheckCircle className="h-4 w-4" />
                        <span>Completed</span>
                      </div>
                    ) : completionPercentage > 0 ? (
                      <span className="text-primary-600">In Progress</span>
                    ) : (
                      <span>Not Started</span>
                    )}
                  </div>

                  <div className="mt-4 flex space-x-2">
                    <button
                      onClick={() => setSelectedPath(pathData)}
                      className="flex-1 btn-primary text-sm"
                    >
                      View Details
                    </button>
                    <button
                      onClick={() => handleAnalyzeProgress(pathData, path.id)}
                      className="flex-1 btn-secondary text-sm"
                    >
                      AI Analysis
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Selected Path Detail Modal */}
      <AnimatePresence>
      {selectedPath && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
        >
          <motion.div 
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
          >
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <h2 className="text-2xl font-bold text-gray-900">
                {selectedPath.learning_path?.title}
              </h2>
              <button
                onClick={() => setSelectedPath(null)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              <p className="text-gray-600 mb-8 text-lg">
                {selectedPath.learning_path?.description}
              </p>

              <div className="relative border-l-2 border-primary-200 ml-3 md:ml-6 space-y-12">
                {selectedPath.learning_path?.phases?.map((phase, idx) => (
                  <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.15 }}
                    key={idx} 
                    className="relative pl-8 md:pl-10"
                  >
                    {/* Timeline dot */}
                    <div className="absolute -left-[9px] top-1 h-4 w-4 rounded-full bg-primary-600 border-4 border-white shadow-sm"></div>
                    
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4">
                      <h3 className="text-xl font-bold text-gray-900">{phase.name}</h3>
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-50 text-primary-700 mt-2 sm:mt-0">
                        <Clock className="w-4 h-4 mr-1" />
                        {phase.duration}
                      </span>
                    </div>

                    <div className="space-y-4">
                      {phase.topics?.map((topic, topicIdx) => {
                        const isCompleted = progress.find(p => p.learning_path_id === selectedPath?.id)?.completed_topics?.includes(`${phase.name}-${topic.name}`);
                        return (
                        <div key={topicIdx} className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="text-lg font-semibold text-gray-900">{topic.name}</h4>
                            <input 
                              type="checkbox" 
                              checked={!!isCompleted}
                              onChange={() => handleToggleTopic(topic.name, phase.name)}
                              className="h-5 w-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500 cursor-pointer mt-1"
                            />
                          </div>
                          <p className="text-gray-600 mb-4">{topic.description}</p>
                          
                          {topic.resources?.length > 0 && (
                            <div className="bg-gray-50 rounded-lg p-4">
                              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Recommended Resources</p>
                              <div className="space-y-2">
                                {topic.resources.map((resource, resIdx) => {
                                  const hasValidUrl = resource.url && resource.url !== 'N/A' && resource.url.startsWith('http');
                                  return (
                                    <div key={resIdx} className="flex items-start">
                                      <div className="flex-1">
                                        {hasValidUrl ? (
                                          <a 
                                            href={resource.url} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="group flex items-center text-primary-600 hover:text-primary-700 font-medium transition-colors"
                                          >
                                            <span className="mr-2 border-b border-transparent group-hover:border-primary-600">{resource.name}</span>
                                            <ExternalLink className="h-3.5 w-3.5 opacity-50 group-hover:opacity-100" />
                                          </a>
                                        ) : (
                                          <span className="font-medium text-gray-700">{resource.name}</span>
                                        )}
                                        <span className="text-xs text-gray-500 ml-2 bg-gray-200 px-2 py-0.5 rounded-full">{resource.type}</span>
                                      </div>
                                    </div>
                                  )
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      )})}
                    </div>

                    {phase.milestones?.length > 0 && (
                      <div className="mt-6 bg-green-50 rounded-xl p-4 border border-green-100">
                        <p className="text-sm font-semibold text-green-800 mb-3 flex items-center">
                          <Target className="w-4 h-4 mr-2" />
                          Phase Milestones
                        </p>
                        <div className="space-y-2">
                          {phase.milestones.map((milestone, mIdx) => (
                            <div key={mIdx} className="flex items-start space-x-2 text-sm text-green-700">
                              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                              <span>{milestone}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  )
}

export default Dashboard
