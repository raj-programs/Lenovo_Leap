from flask import Flask, request, jsonify
from flask_cors import CORS
import openai
import os
from dotenv import load_dotenv
import json

load_dotenv()

app = Flask(__name__)
CORS(app)

# Configure OpenAI (using environment variable for API key)
openai.api_key = os.getenv('OPENAI_API_KEY')

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'healthy', 'service': 'AI Learning Path Service'})

@app.route('/generate-learning-path', methods=['POST'])
def generate_learning_path():
    """
    Generate a personalized learning path based on student input
    """
    try:
        data = request.json
        level = data.get('level', 'beginner')
        course = data.get('course', '')
        career_goal = data.get('career_goal', '')
        
        # Validate inputs
        if not course or not career_goal:
            return jsonify({'error': 'Course and career goal are required'}), 400
        
        # Create prompt for AI
        prompt = f"""
        Generate a comprehensive learning path for a student with the following details:
        - Current Level: {level}
        - Course/Subject: {course}
        - Career Goal: {career_goal}
        
        Please provide:
        1. A structured learning path with phases (Beginner, Intermediate, Advanced)
        2. Specific topics to learn in each phase
        3. Recommended courses/resources for each topic. CRITICAL: For EACH topic, you MUST provide at least one VIDEO link (e.g., YouTube) and one DOCUMENTATION/ARTICLE link.
        4. Estimated time for each phase
        5. Key milestones to track progress
        
        Format the response as JSON with this structure:
        {{
            "learning_path": {{
                "title": "Learning Path Title",
                "description": "Brief description",
                "total_duration": "X months",
                "phases": [
                    {{
                        "name": "Phase Name",
                        "level": "beginner|intermediate|advanced",
                        "duration": "X weeks",
                        "topics": [
                            {{
                                "name": "Topic Name",
                                "description": "Topic description",
                                "resources": [
                                    {{"name": "Resource Name", "type": "course|book|video|documentation", "url": "MUST be a genuine, valid, and working URL to a specific resource. If you absolutely cannot provide a direct URL, provide a search query URL like 'https://www.google.com/search?q=course+name'"}}
                                ]
                            }}
                        ],
                        "milestones": ["Milestone 1", "Milestone 2"]
                    }}
                ]
            }}
        }}
        """
        
        # Call OpenAI API
        response = openai.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are an expert educational consultant and learning path designer. Always respond with valid JSON and ensure all resource URLs are genuine, valid links."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=2000
        )
        
        # Parse the response
        content = response.choices[0].message.content
        # Try to extract JSON from the response
        try:
            # Remove markdown code blocks if present
            if '```json' in content:
                content = content.split('```json')[1].split('```')[0].strip()
            elif '```' in content:
                content = content.split('```')[1].split('```')[0].strip()
            
            learning_path = json.loads(content)
            return jsonify(learning_path)
        except json.JSONDecodeError:
            # If JSON parsing fails, return the raw content
            return jsonify({
                'learning_path': {
                    'title': f'Learning Path for {course}',
                    'description': content,
                    'raw_response': content
                }
            })
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/track-progress', methods=['POST'])
def track_progress():
    """
    Analyze student progress and provide AI-powered feedback
    """
    try:
        data = request.json
        completed_topics = data.get('completed_topics', [])
        current_phase = data.get('current_phase', '')
        learning_path = data.get('learning_path', {})
        
        prompt = f"""
        Analyze the following student progress and provide feedback:
        
        Completed Topics: {completed_topics}
        Current Phase: {current_phase}
        Learning Path: {json.dumps(learning_path)}
        
        Provide:
        1. Progress percentage
        2. Strengths demonstrated
        3. Areas for improvement
        4. Recommended next steps
        5. Estimated time to completion
        
        Format as JSON:
        {{
            "progress_analysis": {{
                "completion_percentage": 0-100,
                "strengths": ["strength1", "strength2"],
                "improvement_areas": ["area1", "area2"],
                "next_steps": ["step1", "step2"],
                "estimated_completion_time": "X weeks",
                "motivational_message": "Encouraging message"
            }}
        }}
        """
        
        response = openai.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are an educational progress analyst. Always respond with valid JSON."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=1000
        )
        
        content = response.choices[0].message.content
        try:
            if '```json' in content:
                content = content.split('```json')[1].split('```')[0].strip()
            elif '```' in content:
                content = content.split('```')[1].split('```')[0].strip()
            
            progress_analysis = json.loads(content)
            return jsonify(progress_analysis)
        except json.JSONDecodeError:
            return jsonify({
                'progress_analysis': {
                    'raw_response': content
                }
            })
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/recommend-courses', methods=['POST'])
def recommend_courses():
    """
    Recommend specific courses based on learning path
    """
    try:
        data = request.json
        topic = data.get('topic', '')
        level = data.get('level', 'beginner')
        
        prompt = f"""
        Recommend 3-5 high-quality courses/resources for learning:
        Topic: {topic}
        Level: {level}
        
        Include both free and paid options from platforms like Coursera, Udemy, edX, YouTube, etc.
        
        Format as JSON:
        {{
            "recommendations": [
                {{
                    "name": "Course Name",
                    "platform": "Platform Name",
                    "url": "MUST be a genuine, valid URL to the course. If a specific URL is not known, provide a search link like 'https://www.google.com/search?q=course+name'",
                    "duration": "X hours",
                    "price": "Free or $X",
                    "rating": "4.5/5",
                    "description": "Brief description"
                }}
            ]
        }}
        """
        
        response = openai.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are a course recommendation expert. Always respond with valid JSON and provide genuine, valid URLs for all courses."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=1000
        )
        
        content = response.choices[0].message.content
        try:
            if '```json' in content:
                content = content.split('```json')[1].split('```')[0].strip()
            elif '```' in content:
                content = content.split('```')[1].split('```')[0].strip()
            
            recommendations = json.loads(content)
            return jsonify(recommendations)
        except json.JSONDecodeError:
            return jsonify({
                'recommendations': [],
                'raw_response': content
            })
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5001))
    app.run(host='0.0.0.0', port=port, debug=True)
