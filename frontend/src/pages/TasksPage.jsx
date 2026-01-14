import { useEffect, useState } from "react";
import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";
import AICommandInput from "../components/AICommandInput";
import { FiSearch, FiFilter, FiChevronDown } from "react-icons/fi";

import { 
  Sun, 
  Brain,
  TrendingUp,
  Clock,
  PlayCircle,
  CheckCircle,
  RefreshCw,
  Trash2,
  X
} from "lucide-react";

const TasksPage = () => {
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterState, setFilterState] = useState("all");
  const [showAICommands, setShowAICommands] = useState(false);
// Add these methods to your TasksPage component:

/**
 * Handle AI command execution WITH CONFIRMATION
 */
const handleExecuteAICommand = async (interpretation) => {
  const { action, data, confidence, message } = interpretation;
  
  console.log('AI Command:', { action, data, confidence, message });
  
  // Show confidence warning if low
  if (confidence < 0.4) {
    if (!window.confirm(`⚠️ Low confidence (${Math.round(confidence * 100)}%)\n\nAI thinks: ${message}\n\nContinue anyway?`)) {
      return;
    }
  }
  
  switch (action) {
    case 'CREATE_TASK':
      await handleAICreateTask(data, message);
      break;
      
    case 'UPDATE_TASK_STATE':
      await handleAIUpdateTaskState(data, message);
      break;
      
    case 'DELETE_TASK':
      await handleAIDeleteTask(data, message);
      break;
      
    case 'LIST_TASKS':
      await handleAIListTasks(data, message);
      break;
      
    case 'NO_ACTION':
      alert(`❌ ${message}`);
      break;
      
    default:
      console.warn('Unknown AI action:', action);
  }
};

/**
 * Create task via AI - ASK FOR CONFIRMATION FIRST
 */
const handleAICreateTask = async (data, aiMessage) => {
  if (!data.title) {
    alert('❌ Could not extract task title from command');
    return;
  }
  
  // Show confirmation dialog
  const userConfirmed = window.confirm(
    `🤖 AI Suggestion:\n\n${aiMessage}\n\nDo you want to add "${data.title}" to your task list?${
      data.description ? `\n\nDescription: ${data.description}` : ''
    }`
  );
  
  if (!userConfirmed) {
    alert('Task creation cancelled');
    return;
  }
  
  try {
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        title: data.title, 
        description: data.description || "" 
      }),
    });
    
    if (res.ok) {
      loadTasks();
      alert(`✅ Task added: "${data.title}"`);
    } else {
      alert('❌ Failed to create task');
    }
  } catch (error) {
    console.error("Error creating task:", error);
    alert("❌ Error creating task");
  }
};

/**
 * Update task state via AI - FIND TASK FIRST, THEN CONFIRM
 */
const handleAIUpdateTaskState = async (data, aiMessage) => {
  let taskToUpdate = null;
  
  // If taskId is provided, find the task
  if (data.taskId) {
    taskToUpdate = tasks.find(t => t._id === data.taskId);
  }
  
  // If no task found but we have task reference in message, try to find it
  if (!taskToUpdate && data.taskId) {
    // Try to extract task name from AI message
    const taskNameMatch = aiMessage.match(/"([^"]+)"/);
    if (taskNameMatch) {
      const taskName = taskNameMatch[1];
      const matchingTasks = tasks.filter(t => 
        t.title.toLowerCase().includes(taskName.toLowerCase()) ||
        taskName.toLowerCase().includes(t.title.toLowerCase())
      );
      
      if (matchingTasks.length === 1) {
        taskToUpdate = matchingTasks[0];
      } else if (matchingTasks.length > 1) {
        // Let user choose
        const taskList = matchingTasks.map((t, i) => `${i + 1}. ${t.title} (${t.state})`).join('\n');
        const choice = prompt(
          `Multiple tasks match "${taskName}":\n\n${taskList}\n\nEnter the number of the task you want to update:`
        );
        const index = parseInt(choice) - 1;
        if (index >= 0 && index < matchingTasks.length) {
          taskToUpdate = matchingTasks[index];
        }
      }
    }
  }
  
  if (!taskToUpdate) {
    alert(`❌ Could not find task to update.\n\nAI suggested: ${aiMessage}`);
    return;
  }
  
  // Determine target state
  let targetState = data.state;
  if (!targetState) {
    // Auto-progress: Not Started → In Progress → Completed
    targetState = taskToUpdate.state === "Not Started" ? "In Progress" : "Completed";
  }
  
  // Show confirmation dialog
  const userConfirmed = window.confirm(
    `🤖 AI Suggestion:\n\n${aiMessage}\n\nCurrent: "${taskToUpdate.title}" is ${taskToUpdate.state}\nChange to: ${targetState}\n\nProceed?`
  );
  
  if (!userConfirmed) {
    alert('Task update cancelled');
    return;
  }
  
  try {
    const res = await fetch(`/api/tasks/${taskToUpdate._id}/state`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ state: targetState }),
    });
    
    if (res.ok) {
      loadTasks();
      alert(`✅ Task updated: "${taskToUpdate.title}" is now ${targetState}`);
      
      // Update selected task if it's the one being viewed
      if (selectedTask && selectedTask._id === taskToUpdate._id) {
        const updatedTask = { ...taskToUpdate, state: targetState };
        setSelectedTask(updatedTask);
      }
    }
  } catch (error) {
    console.error("Error updating task state:", error);
    alert("❌ Error updating task");
  }
};

/**
 * Delete task via AI - USE EXISTING CONFIRMATION
 */
const handleAIDeleteTask = async (data, aiMessage) => {
  let taskToDelete = null;
  
  // If taskId is provided, find the task
  if (data.taskId) {
    taskToDelete = tasks.find(t => t._id === data.taskId);
  }
  
  // If no task found, try to find by name
  if (!taskToDelete) {
    // Try to extract task name from AI message
    const taskNameMatch = aiMessage.match(/"([^"]+)"/);
    if (taskNameMatch) {
      const taskName = taskNameMatch[1];
      taskToDelete = tasks.find(t => 
        t.title.toLowerCase().includes(taskName.toLowerCase())
      );
    }
  }
  
  if (!taskToDelete) {
    alert(`❌ Could not find task to delete.\n\nAI suggested: ${aiMessage}`);
    return;
  }
  
  // Use same confirmation as manual delete (this will show the confirmation dialog)
  if (window.confirm(`Are you sure you want to delete "${taskToDelete.title}"?\n\nAI suggested: ${aiMessage}`)) {
    try {
      await fetch(`/api/tasks/${data.taskId}`, { method: "DELETE" });
      loadTasks();
      setSelectedTask(null);
      alert(`✅ Task deleted: "${taskToDelete.title}"`);
    } catch (error) {
      console.error("Error deleting task:", error);
      alert("❌ Error deleting task");
    }
  }
};

/**
 * List/filter tasks via AI - NO CONFIRMATION NEEDED
 */
const handleAIListTasks = async (data, aiMessage) => {
  if (data.filterState) {
    setFilterState(data.filterState);
    alert(`✅ ${aiMessage}`);
  }
  
  // If specific task ID is provided, select it
  if (data.taskId) {
    const task = tasks.find(t => t._id === data.taskId);
    if (task) {
      setSelectedTask(task);
    }
  }
};


  const loadTasks = async () => {
    const res = await fetch("/api/tasks");
    const data = await res.json();
    setTasks(data);
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleDelete = async (id, e) => {
    e?.stopPropagation?.();
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    loadTasks();
    setSelectedTask(null);
  };

  const handleUpdateState = async (task, e) => {
    e?.stopPropagation?.();
    const nextState =
      task.state === "Not Started"
        ? "In Progress"
        : task.state === "In Progress"
        ? "Completed"
        : "Completed";

    await fetch(`/api/tasks/${task._id}/state`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ state: nextState }),
    });
    loadTasks();
  };

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         task.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterState === "all" || task.state === filterState;
    return matchesSearch && matchesFilter;
  });

  const taskStats = {
    total: tasks.length,
    notStarted: tasks.filter(t => t.state === "Not Started").length,
    inProgress: tasks.filter(t => t.state === "In Progress").length,
    completed: tasks.filter(t => t.state === "Completed").length,
  };

  const getStateIcon = (state) => {
    switch (state) {
      case "Not Started":
        return <Clock className="w-6 h-6 text-white" />;
      case "In Progress":
        return <PlayCircle className="w-6 h-6 text-white" />;
      case "Completed":
        return <CheckCircle className="w-6 h-6 text-white" />;
      default:
        return <Clock className="w-6 h-6 text-gray-400" />;
    }
  };

  const getStateColor = (state) => {
    switch (state) {
      case "Not Started":
        return "bg-gradient-to-r from-amber-100 to-amber-50 text-amber-800 border-amber-200";
      case "In Progress":
        return "bg-gradient-to-r from-yellow-100 to-yellow-50 text-yellow-800 border-yellow-200";
      case "Completed":
        return "bg-gradient-to-r from-green-100 to-green-50 text-green-800 border-green-200";
      default:
        return "bg-gradient-to-r from-gray-100 to-gray-50 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="w-full">

      {/* Add AI Command Bar at the top */}
      <div className="mb-6">
        <button
          onClick={() => setShowAICommands(!showAICommands)}
          className="flex items-center gap-2 px-4 py-3 mb-4 bg-gradient-to-r from-purple-500 to-indigo-500 text-white rounded-xl hover:from-purple-600 hover:to-indigo-600 transition-all duration-200"
        >
          <Brain className="w-5 h-5" />
          {showAICommands ? "Hide AI Commands" : "Use AI Commands"}
        </button>
        
   

{showAICommands && (
  <div className="mb-6 p-5 bg-gradient-to-br from-white to-purple-50/30 rounded-2xl border-2 border-purple-100 shadow-sm">
    <div className="flex items-center gap-3 mb-4">
      <div className="p-2 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-lg">
        <Brain className="w-5 h-5 text-white" />
      </div>
      <div>
        <h3 className="font-bold text-purple-900">AI Command Assistant</h3>
        <p className="text-sm text-purple-700/70">Speak naturally to manage your tasks</p>
      </div>
    </div>
    <AICommandInput 
      onExecuteAICommand={handleExecuteAICommand}  // Add this prop
      tasks={tasks}
    />
  </div>
)}
      </div>

      {/* Page Header */}
      <div className="mb-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-amber-900 via-yellow-800 to-amber-700 bg-clip-text text-transparent">
            Task Dashboard
          </h1>
          <p className="text-amber-800/70 mt-2">
            Manage your tasks efficiently in a warm, organized workspace
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-2xl border-2 border-amber-100 p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-gradient-to-br from-amber-500 to-yellow-500 rounded-lg">
                <Sun className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl font-bold text-amber-900">{taskStats.total}</span>
            </div>
            <p className="text-sm font-medium text-amber-800">Total Tasks</p>
          </div>

          <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-2xl border-2 border-amber-100 p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-gradient-to-br from-amber-600 to-amber-700 rounded-lg">
                <Clock className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl font-bold text-amber-900">{taskStats.notStarted}</span>
            </div>
            <p className="text-sm font-medium text-amber-800">Not Started</p>
          </div>

          <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-2xl border-2 border-amber-100 p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-lg">
                <PlayCircle className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl font-bold text-amber-900">{taskStats.inProgress}</span>
            </div>
            <p className="text-sm font-medium text-amber-800">In Progress</p>
          </div>

          <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-2xl border-2 border-amber-100 p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-gradient-to-br from-green-500 to-green-600 rounded-lg">
                <CheckCircle className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl font-bold text-amber-900">{taskStats.completed}</span>
            </div>
            <p className="text-sm font-medium text-amber-800">Completed</p>
          </div>
        </div>
      </div>

      {/* Main Content Area - Form Left, Tasks Right */}
      <div className="flex flex-col lg:flex-row gap-8">
        {/* LEFT COLUMN - Task Form & Details */}
        <div className="lg:w-1/3 space-y-6">
          {/* Task Form */}
          <div className="bg-gradient-to-br from-amber-50 via-yellow-50 to-amber-50 rounded-2xl border-2 border-amber-100 shadow-lg overflow-hidden">
            <div className="px-6 py-4 bg-gradient-to-r from-amber-900 to-yellow-800">
              <h2 className="text-xl font-bold text-amber-50">Create New Task</h2>
            </div>
            <div className="p-6">
              <TaskForm onAdded={loadTasks} />
            </div>
          </div>

          {/* Selected Task Details - Only show when task is selected */}
          {selectedTask && (
            <div className="bg-gradient-to-br from-white to-amber-50/30 rounded-2xl border-2 border-amber-100 shadow-lg overflow-hidden">
              <div className="px-6 py-4 bg-gradient-to-r from-amber-800 to-amber-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-amber-50">Task Details</h2>
                  <button
                    onClick={() => setSelectedTask(null)}
                    className="p-1.5 hover:bg-amber-700/50 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5 text-amber-200" />
                  </button>
                </div>
              </div>
              
              <div className="p-6">
                <div className="mb-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2.5 bg-gradient-to-br from-amber-500 to-yellow-500 rounded-xl">
                      {getStateIcon(selectedTask.state)}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-amber-900">{selectedTask.title}</h3>
                      <div className={`px-3 py-1 rounded-full text-sm font-medium inline-block mt-2 ${getStateColor(selectedTask.state)}`}>
                        {selectedTask.state}
                      </div>
                    </div>
                  </div>

                  {selectedTask.description && (
                    <div className="mb-6">
                      <h4 className="text-sm font-semibold text-amber-800 mb-2">Description</h4>
                      <p className="text-amber-700/80 bg-amber-50/50 rounded-xl p-4 border border-amber-100">
                        {selectedTask.description}
                      </p>
                    </div>
                  )}

                  <div className="space-y-3">
                    <div className="flex items-center justify-between py-2 border-b border-amber-100">
                      <span className="text-sm text-amber-700/70">Created</span>
                      <span className="text-sm font-medium text-amber-900">
                        {new Date(selectedTask.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-amber-100">
                      <span className="text-sm text-amber-700/70">Last Updated</span>
                      <span className="text-sm font-medium text-amber-900">
                        {new Date(selectedTask.updatedAt || selectedTask.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={(e) => handleUpdateState(selectedTask, e)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-amber-600 to-yellow-600 text-white hover:from-amber-700 hover:to-yellow-700 transition-all duration-200 font-medium"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Next State
                  </button>
                  <button
                    onClick={(e) => handleDelete(selectedTask._id, e)}
                    className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-red-100 to-red-50 text-red-700 hover:text-red-800 border-2 border-red-200 hover:border-red-300 transition-all duration-200 font-medium"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Productivity Tips - Show when no task is selected */}
          {!selectedTask && (
            <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-2xl border-2 border-amber-100 p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-gradient-to-br from-amber-500 to-yellow-500 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-bold text-amber-900">Productivity Tips</h3>
              </div>
              <ul className="space-y-3 text-sm text-amber-700/80">
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-gradient-to-r from-amber-500 to-yellow-500 rounded-full mt-1.5"></div>
                  <span>Break large tasks into smaller, manageable steps</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-gradient-to-r from-amber-500 to-yellow-500 rounded-full mt-1.5"></div>
                  <span>Update task states regularly to track progress</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-gradient-to-r from-amber-500 to-yellow-500 rounded-full mt-1.5"></div>
                  <span>Use descriptions for important details and context</span>
                </li>
              </ul>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN - Task List */}
        <div className="lg:w-2/3">
          {/* Search and Filter Bar */}
         <div className="mb-6">
  <div className="flex flex-col sm:flex-row gap-4 mb-4">

    {/* Search Bar */}
    <div className="flex-1 relative">
      <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-600 w-5 h-5 pointer-events-none" />

      <input
        type="text"
        placeholder="Search tasks..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="w-full pl-12 pr-4 py-3 bg-white border-2 border-amber-200 rounded-xl 
                   focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-100 
                   placeholder:text-amber-400"
      />
    </div>

    {/* Filter Dropdown */}
    <div className="relative min-w-[220px]">

  {/* Filter Icon (Left) */}
  <FiFilter className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-600 w-5 h-5 pointer-events-none" />

  {/* Dropdown Arrow (Right) */}
  <FiChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-amber-600 w-5 h-5 pointer-events-none" />

  <select
    value={filterState}
    onChange={(e) => setFilterState(e.target.value)}
    className="w-full pl-12 pr-12 py-3 bg-white border-2 border-amber-200 rounded-xl
               focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-100
               text-amber-800 appearance-none cursor-pointer"
  >
    <option value="all">All States</option>
    <option value="Not Started">Not Started</option>
    <option value="In Progress">In Progress</option>
    <option value="Completed">Completed</option>
  </select>
</div>


  </div>
</div>


         

          {/* Task List */}
          <TaskList
            tasks={filteredTasks}
            onRefresh={loadTasks}
            onSelect={setSelectedTask}
            selectedTask={selectedTask}
          />

          

         
        </div>
      </div>
    </div>
  );
};

export default TasksPage;