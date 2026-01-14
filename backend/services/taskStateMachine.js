export const isValidStateTransition = (currentState, nextState) => {
  const allowedTransitions = {
    "Not Started": ["In Progress"],
    "In Progress": ["Completed"],
    "Completed": [],
  };

  return allowedTransitions[currentState]?.includes(nextState);
};
