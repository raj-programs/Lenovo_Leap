import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import LearningPathCard from '../components/LearningPathCard'
import { motion, AnimatePresence } from 'framer-motion'

const LearningPath = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    level: 'beginner',
    course: '',
    career_goal: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [generatedPath, setGeneratedPath] = useState(null)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/learning-paths/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          userId: user?.id
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate learning path')
      }

      setGeneratedPath(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleViewDetails = (path) => {
    // Store the path in localStorage to view in dashboard
    localStorage.setItem('currentPath', JSON.stringify(path))
    navigate('/dashboard')
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Generate Your Learning Path</h1>
        <p className="text-gray-600">Tell us about your goals and we'll create a personalized path for you</p>
      </div>

      {!generatedPath ? (
        <div className="card max-w-2xl mx-auto">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Level
              </label>
              <select
                name="level"
                value={formData.level}
                onChange={handleChange}
                className="input-field"
                required
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Course / Subject
              </label>
              <input
                type="text"
                name="course"
                value={formData.course}
                onChange={handleChange}
                placeholder="e.g., Web Development, Data Science, Machine Learning"
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Career Goal
              </label>
              <input
                type="text"
                name="career_goal"
                value={formData.career_goal}
                onChange={handleChange}
                placeholder="e.g., Full Stack Developer, Data Scientist, AI Engineer"
                className="input-field"
                required
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5" />
                  <span>Generate Learning Path</span>
                </>
              )}
            </button>
          </form>
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Your Personalized Learning Path</h2>
            <p className="text-gray-600">Review your path below or generate a new one</p>
          </div>
          
          <LearningPathCard 
            learningPath={generatedPath} 
            onViewDetails={handleViewDetails}
          />
          
          <button
            onClick={() => setGeneratedPath(null)}
            className="w-full btn-secondary"
          >
            Generate New Path
          </button>
        </motion.div>
      )}
    </div>
  )
}

export default LearningPath
