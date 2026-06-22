import { Clock, Target, BookOpen, CheckCircle } from 'lucide-react'
import { motion } from 'framer-motion'
const LearningPathCard = ({ learningPath, onViewDetails }) => {
  if (!learningPath || !learningPath.learning_path) {
    return null
  }

  const path = learningPath.learning_path

  return (
    <motion.div 
      whileHover={{ y: -5, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="card hover:shadow-xl transition-shadow duration-300 border border-gray-100 bg-white"
    >
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-xl font-bold text-gray-900">{path.title}</h3>
        <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-medium">
          {path.total_duration}
        </span>
      </div>
      
      <p className="text-gray-600 mb-4">{path.description}</p>
      
      <div className="flex items-center space-x-4 text-sm text-gray-500 mb-4">
        <div className="flex items-center space-x-1">
          <Target className="h-4 w-4" />
          <span>{path.phases?.length || 0} Phases</span>
        </div>
        <div className="flex items-center space-x-1">
          <BookOpen className="h-4 w-4" />
          <span>{path.phases?.reduce((acc, phase) => acc + (phase.topics?.length || 0), 0) || 0} Topics</span>
        </div>
      </div>

      <div className="space-y-2 mb-4">
        {path.phases?.slice(0, 2).map((phase, index) => (
          <div key={index} className="flex items-start space-x-2 text-sm">
            <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
            <div>
              <span className="font-medium text-gray-700">{phase.name}</span>
              <span className="text-gray-500 ml-2">({phase.duration})</span>
            </div>
          </div>
        ))}
        {path.phases?.length > 2 && (
          <p className="text-sm text-gray-500 pl-6">+{path.phases.length - 2} more phases</p>
        )}
      </div>

      <button
        onClick={() => onViewDetails(learningPath)}
        className="w-full btn-primary"
      >
        View Details
      </button>
    </motion.div>
  )
}

export default LearningPathCard
