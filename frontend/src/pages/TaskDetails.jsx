import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Clock,
  PlayCircle,
  CheckCircle,
  Calendar,
  RefreshCw,
  Trash2,
  FileText,
  Sun,
  Coffee,
  Flag,
  Users,
  Share2,
  Tag,
  MoreVertical,
  Edit2,
  Save,
  X,
} from "lucide-react";

const TaskDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [editedTitle, setEditedTitle] = useState("");
  const [editedDescription, setEditedDescription] = useState("");

  useEffect(() => {
    const loadTask = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/tasks`);
        const data = await res.json();
        const found = data.find((t) => t._id === id);
        setTask(found);
        if (found) {
          setEditedTitle(found.title);
          setEditedDescription(found.description || "");
        }
      } catch (error) {
        console.error("Error loading task:", error);
      } finally {
        setLoading(false);
      }
    };
    loadTask();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    try {
      await fetch(`/api/tasks/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  const handleUpdateState = async () => {
    if (!task) return;

    const nextState =
      task.state === "Not Started"
        ? "In Progress"
        : task.state === "In Progress"
        ? "Completed"
        : "Completed";

    try {
      const res = await fetch(`/api/tasks/${task._id}/state`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ state: nextState }),
      });

      if (res.ok) {
        // Refresh the task data
        const res = await fetch(`/api/tasks`);
        const data = await res.json();
        const found = data.find((t) => t._id === id);
        setTask(found);
      }
    } catch (error) {
      console.error("Error updating state:", error);
    }
  };

  const handleSaveTitle = async () => {
    if (!task || !editedTitle.trim()) return;

    try {
      const res = await fetch(`/api/tasks/${task._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editedTitle }),
      });

      if (res.ok) {
        const updatedTask = await res.json();
        setTask(updatedTask);
        setIsEditingTitle(false);
      }
    } catch (error) {
      console.error("Error updating title:", error);
      // Revert on error
      setEditedTitle(task.title);
    }
  };

  const handleSaveDescription = async () => {
    if (!task) return;

    try {
      const res = await fetch(`/api/tasks/${task._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: editedDescription }),
      });

      if (res.ok) {
        const updatedTask = await res.json();
        setTask(updatedTask);
        setIsEditingDescription(false);
      }
    } catch (error) {
      console.error("Error updating description:", error);
      // Revert on error
      setEditedDescription(task.description || "");
    }
  };

  const cancelEditTitle = () => {
    setEditedTitle(task.title);
    setIsEditingTitle(false);
  };

  const cancelEditDescription = () => {
    setEditedDescription(task.description || "");
    setIsEditingDescription(false);
  };

  const getStateIcon = (state) => {
    switch (state) {
      case "Not Started":
        return <Clock className="w-5 h-5 text-white" />;
      case "In Progress":
        return <PlayCircle className="w-5 h-5 text-white" />;
      case "Completed":
        return <CheckCircle className="w-5 h-5 text-white" />;
      default:
        return <Clock className="w-5 h-5 text-white" />;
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

  const getStateBadgeColor = (state) => {
    switch (state) {
      case "Not Started":
        return "bg-gradient-to-r from-amber-600 to-amber-700 text-white";
      case "In Progress":
        return "bg-gradient-to-r from-yellow-600 to-yellow-700 text-white";
      case "Completed":
        return "bg-gradient-to-r from-green-600 to-green-700 text-white";
      default:
        return "bg-gradient-to-r from-gray-600 to-gray-700 text-white";
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Not specified";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-yellow-50/30 to-amber-50/30 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center gap-3 mb-4">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-amber-600 to-yellow-500 rounded-xl blur-md opacity-50"></div>
              <div className="relative p-4 bg-gradient-to-br from-amber-800 via-amber-700 to-yellow-700 rounded-2xl">
                <Sun className="w-10 h-10 text-amber-200 animate-pulse" />
              </div>
            </div>
          </div>
          <h2 className="text-xl font-semibold text-amber-900">
            Loading Task Details...
          </h2>
          <p className="text-amber-700/70 mt-2">
            Please wait while we fetch your task
          </p>
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-yellow-50/30 to-amber-50/30 flex items-center justify-center">
        <div className="text-center max-w-md p-8">
          <div className="inline-flex p-4 bg-gradient-to-br from-amber-200 to-yellow-200 rounded-2xl mb-4">
            <FileText className="w-12 h-12 text-amber-600/50" />
          </div>
          <h2 className="text-2xl font-bold text-amber-900 mb-3">
            Task Not Found
          </h2>
          <p className="text-amber-700/70 mb-6">
            The task you're looking for doesn't exist or has been deleted.
          </p>
          <button
            onClick={() => navigate("/")}
            className="px-6 py-3 bg-gradient-to-r from-amber-600 to-yellow-600 text-white rounded-xl hover:from-amber-700 hover:to-yellow-700 transition-all duration-200 font-medium"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-yellow-50/30 to-amber-50/30">
      {/* Navigation Header */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-gradient-to-r from-amber-50/90 to-yellow-50/90 border-b border-amber-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-amber-800 hover:text-amber-900 hover:bg-amber-50 transition-all duration-200 border-2 border-amber-200 hover:border-amber-300 font-medium"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Tasks
            </button>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-amber-700/70">
                Task Details
              </span>
              <div className="w-2 h-2 bg-gradient-to-r from-amber-500 to-yellow-500 rounded-full"></div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        {/* Main Content */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Column - Task Details */}
          <div className="lg:w-2/3">
            {/* Task Header */}
            <div className="mb-8">
              <div className="flex items-start justify-between mb-6">
                <div className="flex-1 min-w-0 mr-4">
                  {" "}
                  {/* Added min-w-0 and mr-4 */}
                  <div className="flex items-center gap-3 mb-2">
                    {isEditingTitle ? (
                      <div className="flex-1 flex flex-col sm:flex-row sm:items-center gap-3">
                        <div className="flex-1 min-w-0">
                          <input
                            type="text"
                            value={editedTitle}
                            onChange={(e) => setEditedTitle(e.target.value)}
                            className="w-full text-3xl sm:text-4xl font-bold bg-transparent border-b-2 border-amber-500 focus:outline-none focus:border-amber-600 text-amber-900"
                            autoFocus
                          />
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={handleSaveTitle}
                            className="p-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 shrink-0"
                            disabled={!editedTitle.trim()}
                          >
                            <Save className="w-4 h-4" />
                          </button>
                          <button
                            onClick={cancelEditTitle}
                            className="p-2 bg-gradient-to-r from-red-100 to-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition-all duration-200 shrink-0"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h2 className="text-3xl sm:text-4xl font-bold leading-relaxed relative">
                          <span className="bg-gradient-to-r from-amber-900 via-yellow-800 to-amber-700 bg-clip-text text-transparent">
                            {task.title}
                          </span>
                        </h2>
                        <button
                          onClick={() => setIsEditingTitle(true)}
                          className="p-2 hover:bg-amber-100 rounded-lg transition-all duration-200 text-amber-600 hover:text-amber-700 shrink-0"
                        >
                          <Edit2 className="w-5 h-5" />
                        </button>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-4 flex-wrap">
                    <div
                      className={`px-4 py-2 rounded-full ${getStateBadgeColor(
                        task.state
                      )} text-white font-medium flex items-center gap-2 shrink-0`}
                    >
                      {getStateIcon(task.state)}
                      {task.state}
                    </div>
                    <div className="text-sm text-amber-700/70 flex items-center gap-2 shrink-0">
                      <Calendar className="w-4 h-4" />
                      Created {formatDate(task.createdAt)}
                    </div>
                  </div>
                </div>

                {/* Action Buttons - Added flex-shrink-0 to prevent wrapping */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={handleUpdateState}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-yellow-600 text-white hover:from-amber-700 hover:to-yellow-700 transition-all duration-200 font-medium whitespace-nowrap"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Next State
                  </button>

                  <button
                    onClick={handleDelete}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-100 to-red-50 text-red-700 hover:text-red-800 border-2 border-red-200 hover:border-red-300 transition-all duration-200 font-medium whitespace-nowrap"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="h-2 bg-gradient-to-r from-amber-100 via-yellow-100 to-amber-100 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    task.state === "Not Started"
                      ? "w-1/3 bg-gradient-to-r from-amber-400 to-amber-500"
                      : task.state === "In Progress"
                      ? "w-2/3 bg-gradient-to-r from-yellow-400 to-yellow-500"
                      : "w-full bg-gradient-to-r from-green-400 to-green-500"
                  }`}
                ></div>
              </div>
            </div>

            {/* Description Card */}
            <div className="bg-gradient-to-br from-white to-amber-50/30 rounded-2xl border-2 border-amber-100 shadow-sm overflow-hidden mb-8">
              <div className="px-6 py-4 bg-gradient-to-r from-amber-100 to-yellow-100 border-b border-amber-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-amber-700" />
                    <h3 className="font-bold text-amber-900">Description</h3>
                  </div>
                  {!isEditingDescription && (
                    <button
                      onClick={() => setIsEditingDescription(true)}
                      className="p-2 hover:bg-amber-200 rounded-lg transition-all duration-200 text-amber-600 hover:text-amber-700"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
              <div className="p-6">
                {isEditingDescription ? (
                  <div className="space-y-4">
                    <textarea
                      value={editedDescription}
                      onChange={(e) => setEditedDescription(e.target.value)}
                      className="w-full min-h-[200px] p-4 bg-gradient-to-br from-amber-50 to-white border-2 border-amber-200 rounded-xl focus:outline-none focus:border-amber-300 text-amber-800 resize-none"
                      placeholder="Add a description for this task..."
                      autoFocus
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={handleSaveDescription}
                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 font-medium"
                      >
                        <Save className="w-4 h-4" />
                        Save Description
                      </button>
                      <button
                        onClick={cancelEditDescription}
                        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-100 to-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition-all duration-200 font-medium"
                      >
                        <X className="w-4 h-4" />
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : task.description ? (
                  <div
                    onClick={() => setIsEditingDescription(true)}
                    className="cursor-pointer hover:bg-gradient-to-br from-amber-50/50 to-transparent -m-6 p-6 rounded-xl transition-all duration-200"
                  >
                    <p className="text-amber-800/80 leading-relaxed text-lg">
                      {task.description}
                    </p>
                    <div className="mt-4 pt-4 border-t border-amber-100/50 flex items-center gap-2 text-sm text-amber-600/70">
                      <Edit2 className="w-3 h-3" />
                      Click to edit description
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => setIsEditingDescription(true)}
                    className="text-center py-8 cursor-pointer hover:bg-gradient-to-br from-amber-50/50 to-transparent rounded-xl transition-all duration-200"
                  >
                    <div className="inline-flex p-3 bg-gradient-to-br from-amber-200 to-yellow-200 rounded-xl mb-3">
                      <FileText className="w-8 h-8 text-amber-600/50" />
                    </div>
                    <p className="text-amber-700/70">
                      Click to add a description for this task...
                    </p>
                    <div className="mt-2 flex items-center justify-center gap-2 text-sm text-amber-600/70">
                      <Edit2 className="w-3 h-3" />
                      Click to add description
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Sidebar */}
          <div className="lg:w-1/3">
            <div className="space-y-6">
              {/* Status Card */}
              <div className="bg-gradient-to-br from-white to-amber-50/30 rounded-2xl border-2 border-amber-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 bg-gradient-to-r from-amber-800 to-amber-700">
                  <h3 className="font-bold text-amber-50">Task Status</h3>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-amber-700/70">
                        Current State
                      </span>
                      <div
                        className={`px-3 py-1.5 rounded-full text-sm font-medium ${getStateBadgeColor(
                          task.state
                        )} text-white`}
                      >
                        {task.state}
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-amber-700/70">
                        Priority
                      </span>
                      <span className="text-sm font-medium text-amber-900">
                        Medium
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-amber-700/70">
                        Complexity
                      </span>
                      <span className="text-sm font-medium text-amber-900">
                        Simple
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={handleUpdateState}
                    className="w-full mt-6 px-4 py-3 bg-gradient-to-r from-amber-600 to-yellow-600 text-white rounded-xl hover:from-amber-700 hover:to-yellow-700 transition-all duration-200 font-medium flex items-center justify-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Update to Next State
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetails;
