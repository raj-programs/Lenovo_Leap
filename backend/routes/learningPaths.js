const express = require('express');
const router = express.Router();
const axios = require('axios');
const { getDatabase } = require('../database');

const db = getDatabase();
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:5001';

// Generate new learning path
router.post('/generate', async (req, res) => {
  try {
    const { level, course, career_goal, userId } = req.body;

    if (!course || !career_goal) {
      return res.status(400).json({ error: 'Course and career goal are required' });
    }

    // Call AI service to generate learning path
    try {
      const aiResponse = await axios.post(`${AI_SERVICE_URL}/generate-learning-path`, {
        level: level || 'beginner',
        course,
        career_goal
      });

      const learningPathData = aiResponse.data;

      // Save to database if userId provided
      if (userId) {
        const insertedId = await new Promise((resolve) => {
          db.run(
            `INSERT INTO learning_paths (user_id, title, level, course, career_goal, path_data)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
              userId,
              learningPathData.learning_path?.title || `Learning Path for ${course}`,
              level || 'beginner',
              course,
              career_goal,
              JSON.stringify(learningPathData)
            ],
            function(err) {
              if (err) {
                console.error('Error saving learning path:', err);
                resolve(null);
              } else {
                resolve(this.lastID);
              }
            }
          );
        });

        if (insertedId) {
          learningPathData.id = insertedId;
        }
      }

      res.json(learningPathData);
    } catch (aiError) {
      console.error('AI Service error:', aiError.message);
      
      // Fallback: Return a basic learning path structure
      const fallbackPath = {
        learning_path: {
          title: `Learning Path for ${course}`,
          description: `A structured path to help you achieve your goal of becoming a ${career_goal}`,
          total_duration: '3-6 months',
          phases: [
            {
              name: 'Foundation',
              level: level || 'beginner',
              duration: '4-6 weeks',
              topics: [
                {
                  name: 'Introduction to ' + course,
                  description: 'Learn the basics and fundamental concepts',
                  resources: [
                    { name: 'Official Documentation', type: 'course', url: 'N/A' },
                    { name: 'YouTube Tutorial', type: 'video', url: 'N/A' }
                  ]
                }
              ],
              milestones: ['Complete basic tutorials', 'Build first project']
            }
          ]
        }
      };

      res.json(fallbackPath);
    }
  } catch (error) {
    console.error('Error generating learning path:', error);
    res.status(500).json({ error: 'Error generating learning path' });
  }
});

// Get user's learning paths
router.get('/user/:userId', (req, res) => {
  const { userId } = req.params;

  db.all(
    'SELECT * FROM learning_paths WHERE user_id = ? ORDER BY created_at DESC',
    [userId],
    (err, paths) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      // Parse path_data JSON
      const parsedPaths = paths.map(path => ({
        ...path,
        path_data: JSON.parse(path.path_data)
      }));

      res.json(parsedPaths);
    }
  );
});

// Get specific learning path
router.get('/:id', (req, res) => {
  const { id } = req.params;

  db.get('SELECT * FROM learning_paths WHERE id = ?', [id], (err, path) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!path) {
      return res.status(404).json({ error: 'Learning path not found' });
    }

    res.json({
      ...path,
      path_data: JSON.parse(path.path_data)
    });
  });
});

// Delete learning path
router.delete('/:id', (req, res) => {
  const { id } = req.params;

  db.run('DELETE FROM learning_paths WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Learning path not found' });
    }

    res.json({ message: 'Learning path deleted successfully' });
  });
});

module.exports = router;
