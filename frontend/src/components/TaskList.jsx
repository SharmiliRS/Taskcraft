import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  ChevronRight, 
  Trash2, 
  RefreshCw, 
  CheckCircle, 
  Clock, 
  PlayCircle,
  Calendar
} from "lucide-react";

const TaskList = ({ tasks, onRefresh }) => {
  const navigate = useNavigate();

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    onRefresh();
  };

  const handleUpdateState = async (task, e) => {
    e.stopPropagation();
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
    onRefresh();
  };

  const handleTaskClick = (task) => {
    navigate(`/tasks/${task._id}`);
  };

  const getStateIcon = (state) => {
    switch (state) {
      case "Not Started":
        return <Clock className="w-4 h-4 text-amber-600" />;
      case "In Progress":
        return <PlayCircle className="w-4 h-4 text-yellow-600" />;
      case "Completed":
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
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

  const formatDate = (dateString) => {
    if (!dateString) return "No date";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-amber-900 to-yellow-800 bg-clip-text text-transparent">
            Your Tasks
          </h2>
          <p className="text-sm text-amber-700/70 mt-1">
            {tasks.length} task{tasks.length !== 1 ? 's' : ''} in total
          </p>
        </div>
        <button
          onClick={onRefresh}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-100 to-yellow-100 text-amber-800 hover:text-amber-900 border-2 border-amber-200 hover:border-amber-300 transition-all duration-200 hover:shadow-md focus:outline-none focus:ring-0"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        {tasks.length === 0 ? (
          <div className="text-center py-12 bg-gradient-to-br from-amber-50/50 to-yellow-50/50 rounded-2xl border-2 border-dashed border-amber-200">
            <div className="inline-flex p-4 bg-gradient-to-br from-amber-200 to-yellow-200 rounded-2xl mb-4">
              <CheckCircle className="w-12 h-12 text-amber-600/50" />
            </div>
            <h3 className="text-lg font-medium text-amber-800 mb-2">No tasks yet</h3>
            <p className="text-amber-700/70 max-w-sm mx-auto">
              Create your first task to get started. Your tasks will appear here.
            </p>
          </div>
        ) : (
          tasks.map((task) => (
            <div
              key={task._id}
              onClick={() => handleTaskClick(task)}
              className="relative group cursor-pointer transition-all duration-300 transform hover:-translate-y-0.5 focus:outline-none"
              tabIndex={-1} // Prevent focus on the container
            >
              {/* Task Card */}
              <div className="bg-gradient-to-br from-white to-amber-50/30 rounded-2xl border-2 border-amber-100 hover:border-amber-300 shadow-sm hover:shadow-lg overflow-hidden transition-all duration-300">
                <div className="p-5">
                  {/* Task Header */}
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className={`p-2 rounded-lg ${getStateColor(task.state)}`}>
                          {getStateIcon(task.state)}
                        </div>
                        <h3 className="font-bold text-lg text-amber-900 group-hover:text-amber-950 transition-colors line-clamp-1">
                          {task.title}
                        </h3>
                      </div>
                      
                      {/* Description Preview */}
                      {task.description && (
                        <p className="text-amber-800/80 text-sm line-clamp-2 mb-3 ml-12">
                          {task.description}
                        </p>
                      )}

                      {/* Task Metadata */}
                      <div className="flex items-center gap-4 text-sm text-amber-700/70 ml-12">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{formatDate(task.createdAt)}</span>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-xs font-medium ${getStateColor(task.state)}`}>
                          {task.state}
                        </div>
                      </div>
                    </div>

                    {/* Navigation Arrow */}
                    <div className="flex items-center">
                      <div className="p-1.5 rounded-full bg-amber-100 group-hover:bg-amber-200 transition-all duration-300">
                        <ChevronRight className="w-4 h-4 text-amber-600" />
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons - Hidden until hover */}
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-amber-100">
                    <button
                      onClick={(e) => handleUpdateState(task, e)}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-yellow-600 text-white hover:from-amber-700 hover:to-yellow-700 transition-all duration-200 text-sm font-medium opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 focus:outline-none focus:ring-0 active:outline-none"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Next State
                    </button>
                    
                    <button
                      onClick={(e) => handleDelete(task._id, e)}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-red-100 to-red-50 text-red-700 hover:text-red-800 border-2 border-red-200 hover:border-red-300 transition-all duration-200 text-sm font-medium opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 focus:outline-none focus:ring-0 active:outline-none"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="h-1 bg-gradient-to-r from-amber-100 via-yellow-100 to-amber-100">
                  <div className={`h-full transition-all duration-500 ${
                    task.state === "Not Started" 
                      ? 'w-1/3 bg-gradient-to-r from-amber-400 to-amber-500'
                      : task.state === "In Progress"
                      ? 'w-2/3 bg-gradient-to-r from-yellow-400 to-yellow-500'
                      : 'w-full bg-gradient-to-r from-green-400 to-green-500'
                  }`}></div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add global styles to remove focus outlines */}
      <style jsx>{`
        button:focus {
          outline: none !important;
          box-shadow: none !important;
        }
        
        button:active {
          outline: none !important;
        }
        
        *:focus {
          outline: none !important;
        }
      `}</style>
    </div>
  );
};

export default TaskList;