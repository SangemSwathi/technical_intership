// Smart scheduler: Suggest study slots based on deadlines and priorities
const suggestSlots = (tasks) => {
  // Sort by deadline urgency and priority
  const sortedTasks = [...tasks].sort((a, b) => {
    const prio = { high: 3, medium: 2, low: 1 };
    const prioDiff = prio[b.priority] - prio[a.priority];
    const deadlineDiff = new Date(a.deadline) - new Date(b.deadline);
    return deadlineDiff || prioDiff;
  });

  const suggestions = [];
  const studyHours = [9, 10, 11, 14, 15, 16, 19, 20]; // Available hours (with breaks)
  const slotDuration = 50; // 50min study + 10min break

  sortedTasks.forEach(task => {
    const deadlineDays = (new Date(task.deadline) - new Date()) / (1000 * 60 * 60 * 24);
    const slotsNeeded = Math.ceil(task.estimatedDuration / slotDuration);

    for (let i = 0; i < slotsNeeded; i++) {
      // Prefer earlier slots for urgent tasks
      const hourIndex = Math.min(i, studyHours.length - 1);
      const date = new Date();
      date.setDate(date.getDate() + Math.floor(deadlineDays / slotsNeeded));

      suggestions.push({
        date: date.toISOString().split('T')[0],
        startTime: `${String(studyHours[hourIndex]).padStart(2, '0')}:00`,
        endTime: `${String(studyHours[hourIndex] + 1).padStart(2, '0')}:00`
      });
    }
  });

  return suggestions.slice(0, 10); // Top 10 suggestions
};

module.exports = { suggestSlots };

