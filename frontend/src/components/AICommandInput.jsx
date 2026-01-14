import { useState } from "react";
import { Send, Sparkles, Loader2, X } from "lucide-react";
import aiService from "../services/aiService";

const AICommandInput = ({ 
  onExecuteAICommand,  // AI triggers business logic
  tasks = [], 
  disabled = false 
}) => {
  const [command, setCommand] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastInterpretation, setLastInterpretation] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!command.trim() || loading || disabled) return;

    setLoading(true);
    setError("");
    setLastInterpretation(null);

    try {
      // AI interprets the intent
      let interpretation;
      try {
        interpretation = await aiService.interpretCommand(command, tasks);
      } catch (aiError) {
        console.warn('AI service failed, using fallback parser:', aiError.message);
        interpretation = aiService.simpleCommandParser(command, tasks);
      }

      setLastInterpretation(interpretation);

      // AI triggers the business logic (via parent)
      if (interpretation.action !== 'NO_ACTION') {
        await onExecuteAICommand(interpretation);
        setCommand("");
      } else {
        setError(interpretation.message);
      }
    } catch (error) {
      setError(error.message || "Failed to process command");
    } finally {
      setLoading(false);
    }
  };
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="relative">
        <div className="flex gap-2">
          <div className="flex-1 relative">
           <div className="absolute left-4 top-1/2 -translate-y-1/2 z-20 pointer-events-none">
  <Sparkles
    className={`w-5 h-5 ${
      aiService.isEnabled ? "text-purple-600" : "text-gray-500"
    }`}
  />
</div>

            <input
              type="text"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={aiService.isEnabled ? 
                "Try: 'Add task to prepare presentation'" : 
                "AI disabled. Use simple commands like 'add task'"}
              disabled={loading || disabled}
              className="w-full pl-12 pr-12 py-3 bg-white/80 backdrop-blur-sm border-2 border-amber-200 rounded-xl focus:outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-100 disabled:opacity-50 disabled:cursor-not-allowed"
            />
            {command && (
              <button
                type="button"
                onClick={() => setCommand("")}
                className="absolute right-12 top-1/2 transform -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={!command.trim() || loading || disabled}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center gap-2"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
            {loading ? "Thinking..." : "Execute"}
          </button>
        </div>
      </form>

      {/* Error Message */}
      {error && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Interpretation Preview */}
   

{lastInterpretation && !error && (
  <div className="mt-3 p-4 bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-amber-200 rounded-xl">
    <div className="flex items-center justify-between mb-2">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-amber-800">
          {lastInterpretation.action.replace(/_/g, ' ')}
        </span>
      </div>
    </div>
    <p className="text-sm text-amber-700">{lastInterpretation.message}</p>
    <p className="text-xs text-amber-600 mt-2">
      ⚠️ You'll be asked to confirm before anything happens
    </p>
  </div>
)}

      {/* Help Text */}
      <div className="mt-3 text-xs text-gray-500">
        {aiService.isEnabled ? (
          <p>Try: "Add task", "Start working on presentation", "Mark task as completed", "Show all tasks"</p>
        ) : (
          <p>
            AI is disabled. Set <code className="bg-gray-100 px-1 rounded">REACT_APP_GEMINI_API_KEY</code> in your .env file
          </p>
        )}
      </div>
    </div>
  );
};

export default AICommandInput;