const Task = require('../models/Task');
const smartScheduler = require('../utils/smartScheduler');

// Get all tasks
const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.user });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

// Create task
const createTask = async (req, res) => {
  const { title, description, deadline, estimatedDuration, priority } = req.body;
  try {
    const task = new Task({
      userId: req.user,
      title,
      description,
      deadline,
      estimatedDuration,
      priority
    });
    
    // Add smart suggested slots
    task.suggestedSlots = smartScheduler.suggestSlots([task]);
    
    await task.save();
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

// Update task
const updateTask = async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user },
      req.body,
      { new: true }
    );
    if (!task) return res.status(404).json({ msg: 'Task not found' });
    res.json(task);
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

// Delete task
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user });
    if (!task) return res.status(404).json({ msg: 'Task not found' });
    res.json({ msg: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

// Burnout check (called via endpoint or in frontend)
const checkBurnout = async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.user });
    const todaySessions = tasks.flatMap(t => t.studySessions)
      .filter(s => new Date(s.endTime).toDateString() === new Date().toDateString())
      .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

    let continuousMinutes = 0;
    let needsBreak = false;

    for (let i = 0; i < todaySessions.length; i++) {
      const session = todaySessions[i];
      const gapToNext = i < todaySessions.length - 1 ? 
        (new Date(todaySessions[i+1].startTime) - new Date(session.endTime)) / (1000 * 60) : Infinity;

      if (gapToNext > 15) { // More than 15min break resets continuous
        continuousMinutes = session.duration;
      } else {
        continuousMinutes += session.duration;
      }

      if (continuousMinutes > 180) { // 3 hours
        needsBreak = true;
        break;
      }
    }

    res.json({ needsBreak, continuousMinutes, suggestion: needsBreak ? 'Take a 15-30 min break!' : 'Good pace!' });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

// Daily analytics
const getAnalytics = async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.user });
    const totalStudyTime = tasks.reduce((sum, t) => 
      sum + t.studySessions.reduce((s, ss) => s + ss.duration, 0), 0);
    
    const completed = tasks.filter(t => t.status === 'completed').length;
    const pending = tasks.filter(t => t.status === 'pending').length;

    res.json({
      totalStudyTime: Math.round(totalStudyTime / 60), // hours
      completionRate: tasks.length ? (completed / tasks.length * 100) : 0,
      completed,
      pending
    });
  } catch (err) {
    res.status(500).json({ msg: 'Server error' });
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  checkBurnout,
  getAnalytics
};

