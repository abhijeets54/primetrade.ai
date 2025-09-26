const mongoose = require('mongoose');

/**
 * @swagger
 * components:
 *   schemas:
 *     Task:
 *       type: object
 *       required:
 *         - title
 *         - description
 *       properties:
 *         _id:
 *           type: string
 *           description: The auto-generated id of the task
 *         title:
 *           type: string
 *           description: The task title
 *         description:
 *           type: string
 *           description: The task description
 *         status:
 *           type: string
 *           enum: [pending, in-progress, completed]
 *           default: pending
 *           description: The task status
 *         priority:
 *           type: string
 *           enum: [low, medium, high]
 *           default: medium
 *           description: The task priority
 *         dueDate:
 *           type: string
 *           format: date-time
 *           description: The task due date
 *         assignedTo:
 *           type: string
 *           description: The user ID who the task is assigned to
 *         createdBy:
 *           type: string
 *           description: The user ID who created the task
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: The task creation timestamp
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: The task update timestamp
 *       example:
 *         _id: 507f1f77bcf86cd799439011
 *         title: Complete project documentation
 *         description: Write comprehensive documentation for the API
 *         status: pending
 *         priority: high
 *         dueDate: 2023-12-31T23:59:59.000Z
 *         assignedTo: 507f1f77bcf86cd799439012
 *         createdBy: 507f1f77bcf86cd799439013
 *         createdAt: 2023-01-01T00:00:00.000Z
 *         updatedAt: 2023-01-01T00:00:00.000Z
 */

const TaskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a task title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please provide a task description'],
    trim: true,
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  status: {
    type: String,
    enum: {
      values: ['pending', 'in-progress', 'completed'],
      message: 'Status must be either pending, in-progress, or completed'
    },
    default: 'pending'
  },
  priority: {
    type: String,
    enum: {
      values: ['low', 'medium', 'high'],
      message: 'Priority must be either low, medium, or high'
    },
    default: 'medium'
  },
  dueDate: {
    type: Date,
    validate: {
      validator: function(value) {
        return !value || value > new Date();
      },
      message: 'Due date must be in the future'
    }
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Task must be assigned to a user']
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

TaskSchema.index({ assignedTo: 1, status: 1 });
TaskSchema.index({ createdBy: 1 });
TaskSchema.index({ dueDate: 1 });

TaskSchema.pre(/^find/, function(next) {
  this.populate({
    path: 'assignedTo',
    select: 'name email'
  }).populate({
    path: 'createdBy',
    select: 'name email'
  });
  next();
});

module.exports = mongoose.model('Task', TaskSchema);