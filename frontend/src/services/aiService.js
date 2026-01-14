import { GoogleGenerativeAI } from "@google/generative-ai";

class AIService {
  constructor() {
    // Get API key from environment variable
    const apiKey = process.env.REACT_APP_GEMINI_API_KEY;
    if (!apiKey && process.env.NODE_ENV !== 'test') {
      console.warn('Gemini API key not found. AI features will be disabled.');
    }
    
    this.isEnabled = !!apiKey;
    this.genAI = this.isEnabled ? new GoogleGenerativeAI(apiKey) : null;
    this.model = this.isEnabled ? this.genAI.getGenerativeModel({ model: "gemini-pro" }) : null;
  }

  /**
   * Interpret natural language command and convert to structured action
   */
  async interpretCommand(command, existingTasks = []) {
    if (!this.isEnabled) {
      throw new Error('AI service is disabled. Please check your API key.');
    }

    try {
   // In aiService.js, update the prompt to include better task matching:

const prompt = `
You are a task management assistant. Interpret the user's command and convert it into a structured JSON action.

IMPORTANT: You are ONLY interpreting the command, NOT executing it. The system will ask for user confirmation before doing anything.

Available actions:
1. CREATE_TASK - User wants to create a new task
2. UPDATE_TASK_STATE - User wants to update a task's state (Not Started → In Progress → Completed)
3. DELETE_TASK - User wants to delete a task
4. LIST_TASKS - User wants to list/filter tasks
5. NO_ACTION - Command cannot be interpreted

User command: "${command}"

Existing tasks (for reference - match task names carefully):
${existingTasks.map(t => `- "${t.title}" (ID: ${t._id}, State: ${t.state})`).join('\n')}

RULES FOR TASK MATCHING:
1. Look for exact task title matches first
2. If no exact match, look for partial matches (e.g., "presentation" matches "prepare presentation slides")
3. If multiple tasks match, choose the most recent one
4. If you can't identify a specific task, set taskId to null
5. Be conservative - better to return NO_ACTION than guess wrong

RULES FOR STATE CHANGES:
- "start", "begin", "work on" → "In Progress"
- "complete", "finish", "mark as done" → "Completed"
- If unsure about state, return null

Return ONLY valid JSON in this format:
{
  "action": "CREATE_TASK" | "UPDATE_TASK_STATE" | "DELETE_TASK" | "LIST_TASKS" | "NO_ACTION",
  "data": {
    "taskId": "string or null",
    "title": "string or null",
    "description": "string or null",
    "state": "Not Started" | "In Progress" | "Completed" or null,
    "filterState": "all" | "Not Started" | "In Progress" | "Completed" or null
  },
  
  "message": "Clear explanation of what the user wants (include task names in quotes)"
}

Example messages:
- "Create task: 'Prepare presentation'"
- "Mark 'Weekly report' as Completed"
- "Show all In Progress tasks"
- "Could not find task matching 'xyz'"
`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Extract JSON from response (Gemini sometimes adds markdown formatting)
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Failed to parse AI response');
      }
      
      const parsed = JSON.parse(jsonMatch[0]);
      return parsed;
    } catch (error) {
      console.error('AI interpretation error:', error);
      throw new Error(`AI interpretation failed: ${error.message}`);
    }
  }

  /**
   * Extract task reference from command
   */
  extractTaskReference(command, tasks) {
    if (!tasks.length) return null;
    
    const commandLower = command.toLowerCase();
    
    // Common patterns to extract task references
    const patterns = [
      // Patterns like "the X task", "my X task", "X task"
      /\b(the|my|our|that|this)\s+([^.,!?]+?)\s+task\b/i,
      /\b(task\s+(?:about|for|to|named|called)\s+)([^.,!?]+)/i,
      /\b([^.,!?]+?)\s+task\b/i,
      // Direct references in quotes
      /["']([^"']+)["']/,
      // After action words
      /\b(?:start|complete|finish|delete|remove|update|show|view)\s+(?:the\s+)?([^.,!?]+)/i,
    ];
    
    for (const pattern of patterns) {
      const match = command.match(pattern);
      if (match) {
        const extractedText = match[match.length - 1].trim().toLowerCase();
        if (extractedText && extractedText.length > 2) {
          // Find matching tasks
          const matches = tasks.filter(task => {
            const taskTitle = task.title.toLowerCase();
            return taskTitle.includes(extractedText) || 
                   extractedText.includes(taskTitle) ||
                   this.calculateSimilarity(taskTitle, extractedText) > 0.6;
          });
          
          if (matches.length > 0) {
            // Return most recent matching task
            return matches.sort((a, b) => 
              new Date(b.createdAt) - new Date(a.createdAt)
            )[0];
          }
        }
      }
    }
    
    // Fallback: check if any task title appears in the command
    for (const task of tasks) {
      const taskTitle = task.title.toLowerCase();
      if (commandLower.includes(taskTitle) && taskTitle.length > 3) {
        return task;
      }
    }
    
    return null;
  }

  /**
   * Calculate string similarity (simple implementation)
   */
  calculateSimilarity(str1, str2) {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 1.0;
    
    // Check for exact match
    if (longer === shorter) return 1.0;
    
    // Check for substring
    if (longer.includes(shorter)) return 0.8;
    
    // Simple word overlap
    const longerWords = longer.split(/\s+/);
    const shorterWords = shorter.split(/\s+/);
    const commonWords = shorterWords.filter(word => 
      longerWords.some(longWord => longWord.includes(word) || word.includes(longWord))
    );
    
    return commonWords.length / Math.max(longerWords.length, shorterWords.length);
  }

  /**
   * Enhanced simple fallback parser
   */
  simpleCommandParser(command, tasks) {
    const commandLower = command.toLowerCase();
    
    // CREATE TASK
    if (commandLower.match(/\b(add|create|new|make|need|want)\b/)) {
      // Extract title more intelligently
      const createPatterns = [
        /(?:add|create|new|make)\s+(?:a\s+)?(?:new\s+)?(?:task\s+)?(?:to\s+)?(?:called\s+)?['"]?([^'".,!?]+)['"]?/i,
        /(?:i\s+)?(?:need|want)\s+to\s+(?:add|create|make)\s+(.+)/i,
        /(?:add|create)\s+(.+?)\s+(?:task|to do|todo)/i,
        /create\s+(?:a\s+)?task\s+(?:for|about|to)\s+(.+)/i
      ];
      
      let extractedTitle = command;
      for (const pattern of createPatterns) {
        const match = command.match(pattern);
        if (match && match[1]) {
          extractedTitle = match[1].trim();
          break;
        }
      }
      
      // Clean up the title
      extractedTitle = extractedTitle
        .replace(/\s+(?:please|thanks|thank you|ok|okay)$/i, '')
        .replace(/^to\s+/i, '')
        .trim();
      
      // Extract description if present
      let description = null;
      const descMatch = command.match(/(?:about|description|details)[:\s]+(.+)/i);
      if (descMatch) {
        description = descMatch[1].trim();
        // Remove description from title if it was included
        if (extractedTitle.includes(description)) {
          extractedTitle = extractedTitle.replace(description, '').trim();
        }
      }
      
      return {
        action: 'CREATE_TASK',
        data: { 
          title: extractedTitle || "New Task", 
          description, 
          taskId: null, 
          state: null, 
          filterState: null 
        },
        confidence: extractedTitle ? 0.8 : 0.5,
        message: extractedTitle ? 
          `Create task: "${extractedTitle}"${description ? ` with description: ${description}` : ''}` :
          'Create a new task'
      };
    }
    
    // UPDATE TASK STATE
    const statePatterns = {
      'start|begin|commence|initiate': 'In Progress',
      'work on|continue|resume': 'In Progress',
      'complete|finish|done|conclude': 'Completed',
      'mark as (?:complete|done|finished)': 'Completed',
      'change to (?:in progress|working)': 'In Progress',
      'change to (?:complete|done|finished)': 'Completed'
    };
    
    for (const [pattern, state] of Object.entries(statePatterns)) {
      const regex = new RegExp(pattern, 'i');
      if (regex.test(commandLower)) {
        const task = this.extractTaskReference(command, tasks);
        return {
          action: 'UPDATE_TASK_STATE',
          data: { 
            taskId: task?._id || null, 
            title: null, 
            description: null, 
            state, 
            filterState: null 
          },
          confidence: task ? 0.7 : 0.4,
          message: task ? 
            `Change "${task.title}" to ${state}` :
            `Change task to ${state}`
        };
      }
    }
    
    // DELETE TASK
    if (commandLower.match(/\b(delete|remove|erase|clear|trash)\b/)) {
      const task = this.extractTaskReference(command, tasks);
      return {
        action: 'DELETE_TASK',
        data: { 
          taskId: task?._id || null, 
          title: null, 
          description: null, 
          state: null, 
          filterState: null 
        },
        confidence: task ? 0.7 : 0.3,
        message: task ? `Delete "${task.title}"` : 'Delete a task'
      };
    }
    
    // LIST TASKS
    if (commandLower.match(/\b(show|list|view|display|see|get)\b/)) {
      let filterState = 'all';
      
      if (commandLower.includes('not started') || commandLower.includes('pending')) {
        filterState = 'Not Started';
      } else if (commandLower.includes('in progress') || commandLower.includes('working')) {
        filterState = 'In Progress';
      } else if (commandLower.includes('completed') || commandLower.includes('done') || commandLower.includes('finished')) {
        filterState = 'Completed';
      } else if (commandLower.includes('all') || commandLower.includes('every')) {
        filterState = 'all';
      }
      
      // Check for specific task viewing
      const task = this.extractTaskReference(command, tasks);
      if (task && commandLower.match(/\b(show|view|see)\b/)) {
        return {
          action: 'LIST_TASKS',
          data: { 
            taskId: task._id, 
            title: null, 
            description: null, 
            state: null, 
            filterState: 'all' 
          },
          confidence: 0.9,
          message: `Show details for "${task.title}"`
        };
      }
      
      return {
        action: 'LIST_TASKS',
        data: { 
          taskId: null, 
          title: null, 
          description: null, 
          state: null, 
          filterState 
        },
        confidence: 0.8,
        message: filterState === 'all' ? 
          'Show all tasks' : 
          `Show ${filterState} tasks`
      };
    }
    
    // DEFAULT - NO ACTION
    return {
      action: 'NO_ACTION',
      data: { 
        taskId: null, 
        title: null, 
        description: null, 
        state: null, 
        filterState: null 
      },
      confidence: 0.1,
      message: 'Could not understand command. Try: "Add task", "Start working on X", "Show completed tasks"'
    };
  }

  /**
   * Find best matching task from command (legacy method for compatibility)
   */
  findBestMatchingTask(command, tasks) {
    return this.extractTaskReference(command, tasks);
  }
}

// Export singleton instance
export default new AIService();