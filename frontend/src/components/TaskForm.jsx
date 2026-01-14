import { useState } from "react";
import { 
  PlusCircle, 
  XCircle, 
  AlertCircle,
  CheckCircle2,
  Sun
} from "lucide-react";

const TaskForm = ({ onAdded }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Please enter a task title");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
      });
      
      if (res.ok) {
        setTitle("");
        setDescription("");
        setSuccess(true);
        onAdded();
        
        // Reset success message after 3 seconds
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setError("Failed to add task. Please try again.");
      }
    } catch (err) {
      setError("Error adding task. Please check your connection.");
      console.error("Error adding task:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClear = () => {
    setTitle("");
    setDescription("");
    setError("");
    setSuccess(false);
  };

  return (
    <div className="w-full">
      {/* Success Message */}
      {success && (
        <div className="mb-4 animate-fade-in">
          <div className="flex items-center gap-2 p-3 bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-amber-200 rounded-xl">
            <CheckCircle2 className="w-4 h-4 text-amber-600 flex-shrink-0" />
            <p className="text-sm font-medium text-amber-800">Task added successfully!</p>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-4 animate-fade-in">
          <div className="flex items-center gap-2 p-3 bg-gradient-to-r from-red-50/80 to-amber-50/80 border-2 border-amber-300 rounded-xl">
            <AlertCircle className="w-4 h-4 text-amber-700 flex-shrink-0" />
            <p className="text-sm font-medium text-amber-800">{error}</p>
          </div>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title Input */}
        <div>
          <label className="block mb-2 text-sm font-medium text-amber-800">
            Task Title <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setError("");
            }}
            placeholder="What needs to be done?"
            className="w-full px-4 py-3 bg-white/80 backdrop-blur-sm border-2 border-amber-200 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-100 placeholder:text-amber-400/60"
            maxLength={100}
          />
        </div>

        {/* Description Input */}
        <div>
          <label className="block mb-2 text-sm font-medium text-amber-800">
            Description <span className="text-amber-600/70 text-xs">(Optional)</span>
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add details, notes, or instructions..."
            rows="3"
            className="w-full px-4 py-3 bg-white/80 backdrop-blur-sm border-2 border-amber-200 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-100 resize-none placeholder:text-amber-400/60"
            maxLength={500}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={handleClear}
            disabled={isSubmitting}
            className="flex-1 px-4 py-3 font-medium text-amber-800 hover:text-amber-900 disabled:opacity-50 rounded-xl border-2 border-amber-300 hover:border-amber-400 bg-gradient-to-b from-amber-100 to-amber-50 transition-all duration-200"
          >
            Clear
          </button>
          
          <button
            type="submit"
            disabled={isSubmitting || !title.trim()}
            className={`
              flex-1 px-4 py-3 font-medium text-white rounded-xl
              transition-all duration-300 flex items-center justify-center gap-2
              ${isSubmitting || !title.trim()
                ? "bg-amber-400 cursor-not-allowed"
                : "bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-700 hover:to-yellow-700 shadow-md hover:shadow-lg"
              }
            `}
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Adding...
              </>
            ) : (
              <>
                <PlusCircle className="w-4 h-4" />
                Add Task
              </>
            )}
          </button>
        </div>
      </form>

      {/* Add CSS animations */}
      <style jsx>{`
        @keyframes fade-in {
          from { 
            opacity: 0; 
            transform: translateY(-5px); 
          }
          to { 
            opacity: 1; 
            transform: translateY(0); 
          }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default TaskForm;