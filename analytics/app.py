import os
from datetime import datetime, timedelta
from flask import Flask, jsonify, request
from flask_cors import CORS
from pymongo import MongoClient
from bson import ObjectId
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)

# Enable CORS
CORS(app, origins=[os.getenv('FRONTEND_URL', 'http://localhost:5173')])

# MongoDB connection
client = None
db = None

def get_db():
    global client, db
    if db is None:
        mongo_uri = os.getenv('MONGODB_URI')
        if not mongo_uri:
            raise ValueError("MONGODB_URI environment variable is not set")
        client = MongoClient(mongo_uri)
        db = client.get_default_database()
    return db


@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'OK',
        'message': 'QuickTask Analytics Service is running'
    })


@app.route('/analytics/user/<user_id>', methods=['GET'])
def get_user_analytics(user_id):
    """
    Get aggregate statistics for a user
    Returns: total tasks, completed vs pending, distribution by priority, completion rate
    """
    try:
        database = get_db()
        tasks_collection = database.tasks
        
        # Convert string to ObjectId
        try:
            user_object_id = ObjectId(user_id)
        except:
            return jsonify({
                'success': False,
                'message': 'Invalid user ID format'
            }), 400
        
        # Get all tasks for the user
        user_tasks = list(tasks_collection.find({'user': user_object_id}))
        
        # Calculate statistics
        total_tasks = len(user_tasks)
        
        # Status counts
        completed = sum(1 for t in user_tasks if t.get('status') == 'Completed')
        in_progress = sum(1 for t in user_tasks if t.get('status') == 'In Progress')
        todo = sum(1 for t in user_tasks if t.get('status') == 'Todo')
        pending = in_progress + todo
        
        # Priority distribution
        priority_distribution = {
            'Low': sum(1 for t in user_tasks if t.get('priority') == 'Low'),
            'Medium': sum(1 for t in user_tasks if t.get('priority') == 'Medium'),
            'High': sum(1 for t in user_tasks if t.get('priority') == 'High')
        }
        
        # Completion rate
        completion_rate = (completed / total_tasks * 100) if total_tasks > 0 else 0
        
        # Overdue tasks (past due date and not completed)
        now = datetime.utcnow()
        overdue = sum(
            1 for t in user_tasks 
            if t.get('dueDate') and t.get('status') != 'Completed' 
            and t['dueDate'] < now
        )
        
        return jsonify({
            'success': True,
            'data': {
                'totalTasks': total_tasks,
                'completed': completed,
                'pending': pending,
                'inProgress': in_progress,
                'todo': todo,
                'overdue': overdue,
                'priorityDistribution': priority_distribution,
                'completionRate': round(completion_rate, 1)
            }
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500


@app.route('/analytics/productivity/<user_id>', methods=['GET'])
def get_productivity_trends(user_id):
    """
    Get task completion trends over a specified time period
    Query params: period (day, week, month) - default: week
    Returns: tasks created and completed per time interval
    """
    try:
        database = get_db()
        tasks_collection = database.tasks
        
        # Convert string to ObjectId
        try:
            user_object_id = ObjectId(user_id)
        except:
            return jsonify({
                'success': False,
                'message': 'Invalid user ID format'
            }), 400
        
        # Get period from query params
        period = request.args.get('period', 'week')
        
        # Calculate date range based on period
        now = datetime.utcnow()
        if period == 'day':
            # Last 24 hours, hourly breakdown
            start_date = now - timedelta(days=1)
            interval = 'hour'
            num_intervals = 24
        elif period == 'week':
            # Last 7 days, daily breakdown
            start_date = now - timedelta(days=7)
            interval = 'day'
            num_intervals = 7
        elif period == 'month':
            # Last 30 days, daily breakdown
            start_date = now - timedelta(days=30)
            interval = 'day'
            num_intervals = 30
        else:
            return jsonify({
                'success': False,
                'message': 'Invalid period. Use: day, week, or month'
            }), 400
        
        # Get tasks created after start_date
        user_tasks = list(tasks_collection.find({
            'user': user_object_id,
            'createdAt': {'$gte': start_date}
        }))
        
        # Initialize trend data
        trends = []
        
        if interval == 'hour':
            for i in range(num_intervals):
                interval_start = start_date + timedelta(hours=i)
                interval_end = start_date + timedelta(hours=i+1)
                
                created = sum(
                    1 for t in user_tasks 
                    if t.get('createdAt') and interval_start <= t['createdAt'] < interval_end
                )
                completed = sum(
                    1 for t in user_tasks 
                    if t.get('updatedAt') and t.get('status') == 'Completed'
                    and interval_start <= t['updatedAt'] < interval_end
                )
                
                trends.append({
                    'label': interval_start.strftime('%H:%M'),
                    'date': interval_start.isoformat(),
                    'created': created,
                    'completed': completed
                })
        else:
            for i in range(num_intervals):
                interval_start = start_date + timedelta(days=i)
                interval_end = start_date + timedelta(days=i+1)
                
                created = sum(
                    1 for t in user_tasks 
                    if t.get('createdAt') and interval_start <= t['createdAt'] < interval_end
                )
                completed = sum(
                    1 for t in user_tasks 
                    if t.get('updatedAt') and t.get('status') == 'Completed'
                    and interval_start <= t['updatedAt'] < interval_end
                )
                
                trends.append({
                    'label': interval_start.strftime('%b %d'),
                    'date': interval_start.isoformat(),
                    'created': created,
                    'completed': completed
                })
        
        # Calculate summary stats
        total_created = sum(t['created'] for t in trends)
        total_completed = sum(t['completed'] for t in trends)
        
        return jsonify({
            'success': True,
            'data': {
                'period': period,
                'interval': interval,
                'startDate': start_date.isoformat(),
                'endDate': now.isoformat(),
                'summary': {
                    'totalCreated': total_created,
                    'totalCompleted': total_completed
                },
                'trends': trends
            }
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': str(e)
        }), 500


if __name__ == '__main__':
    port = int(os.getenv('PORT', 5001))
    debug = os.getenv('FLASK_ENV', 'development') == 'development'
    app.run(host='0.0.0.0', port=port, debug=debug)
