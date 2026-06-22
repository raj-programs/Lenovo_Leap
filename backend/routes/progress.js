const express = require('express');
const router = express.Router();
const axios = require('axios');
const { getDatabase } = require('../database');

const db = getDatabase();
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:5001';

// Get user progress
router.get('/user/:userId', (req, res) => {
  const { userId } = req.params;

  db.all(
    'SELECT * FROM progress WHERE user_id = ? ORDER BY last_updated DESC',
    [userId],
    (err, progressRecords) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      const parsedProgress = progressRecords.map(record => ({
        ...record,
        completed_topics: JSON.parse(record.completed_topics || '[]')
      }));

      res.json(parsedProgress);
    }
  );
});

// Update progress
router.post('/update', async (req, res) => {
  try {
    const { userId, learningPathId, currentPhase, completedTopics } = req.body;

    if (!userId || !learningPathId) {
      return res.status(400).json({ error: 'User ID and Learning Path ID are required' });
    }

    // Get learning path data
    db.get('SELECT * FROM learning_paths WHERE id = ?', [learningPathId], (err, path) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (!path) {
        return res.status(404).json({ error: 'Learning path not found' });
      }

      const pathData = JSON.parse(path.path_data);
      const totalTopics = countTotalTopics(pathData);
      const completionPercentage = Math.round((completedTopics.length / totalTopics) * 100);

      // Insert or update progress
      db.run(
        `INSERT INTO progress (user_id, learning_path_id, current_phase, completed_topics, completion_percentage)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(user_id, learning_path_id) DO UPDATE SET
         current_phase = excluded.current_phase,
         completed_topics = excluded.completed_topics,
         completion_percentage = excluded.completion_percentage,
         last_updated = CURRENT_TIMESTAMP`,
        [userId, learningPathId, currentPhase, JSON.stringify(completedTopics), completionPercentage],
        function(err) {
          if (err) {
            return res.status(500).json({ error: 'Error updating progress' });
          }

          res.json({
            message: 'Progress updated successfully',
            completion_percentage: completionPercentage,
            completed_topics: completedTopics
          });
        }
      );
    });
  } catch (error) {
    console.error('Error updating progress:', error);
    res.status(500).json({ error: 'Error updating progress' });
  }
});

// Get AI-powered progress analysis
router.post('/analyze', async (req, res) => {
  try {
    const { completedTopics, currentPhase, learningPath } = req.body;

    // Call AI service for progress analysis
    try {
      const aiResponse = await axios.post(`${AI_SERVICE_URL}/track-progress`, {
        completed_topics: completedTopics,
        current_phase: currentPhase,
        learning_path: learningPath
      });

      res.json(aiResponse.data);
    } catch (aiError) {
      console.error('AI Service error:', aiError.message);
      
      // Fallback analysis
      const totalTopics = countTotalTopics(learningPath);
      const completionPercentage = Math.round((completedTopics.length / totalTopics) * 100);

      res.json({
        progress_analysis: {
          completion_percentage: completionPercentage,
          strengths: ['Consistent learning progress'],
          improvement_areas: completionPercentage < 50 ? ['Increase study frequency'] : ['Focus on advanced topics'],
          next_steps: ['Continue with next phase'],
          estimated_completion_time: `${Math.ceil((100 - completionPercentage) / 10)} weeks`,
          motivational_message: completionPercentage > 50 
            ? 'Great progress! Keep pushing forward!' 
            : 'You\'re making steady progress. Stay consistent!'
        }
      });
    }
  } catch (error) {
    console.error('Error analyzing progress:', error);
    res.status(500).json({ error: 'Error analyzing progress' });
  }
});

// Helper function to count total topics
function countTotalTopics(learningPath) {
  let count = 0;
  if (learningPath.learning_path && learningPath.learning_path.phases) {
    learningPath.learning_path.phases.forEach(phase => {
      if (phase.topics) {
        count += phase.topics.length;
      }
    });
  }
  return count || 1;
}

module.exports = router;
