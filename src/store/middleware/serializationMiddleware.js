/**
 * Redux middleware that checks for non-serializable data in actions
 * and logs every state change to the console
 */

const isSerializable = (value) => {
  if (value === null || typeof value !== 'object') {
    return true;
  }

  if (value instanceof Date || value instanceof RegExp || value instanceof Error) {
    return false;
  }

  if (Array.isArray(value)) {
    return value.every(isSerializable);
  }

  if (Object.prototype.toString.call(value) !== '[object Object]') {
    return false;
  }

  for (const key in value) {
    if (!isSerializable(value[key])) {
      return false;
    }
  }

  return true;
};

const findNonSerializableValue = (value, path = '') => {
  if (value === null || typeof value !== 'object') {
    return null;
  }

  if (value instanceof Date || value instanceof RegExp || value instanceof Error) {
    return { path, value };
  }

  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) {
      const result = findNonSerializableValue(value[i], `${path}[${i}]`);
      if (result) return result;
    }
    return null;
  }

  if (Object.prototype.toString.call(value) !== '[object Object]') {
    return { path, value };
  }

  for (const key in value) {
    const result = findNonSerializableValue(value[key], path ? `${path}.${key}` : key);
    if (result) return result;
  }

  return null;
};

export const serializationMiddleware = (store) => (next) => (action) => {
  // Check action for non-serializable data
  const nonSerializableAction = findNonSerializableValue(action, 'action');
  if (nonSerializableAction) {
    console.warn(
      `Non-serializable value found in action at path: ${nonSerializableAction.path}`,
      {
        action: action.type,
        value: nonSerializableAction.value,
        fullAction: action
      }
    );
  }

  // Get previous state for comparison
  const prevState = store.getState();
  
  // Execute the action
  const result = next(action);
  
  // Get new state after action
  const nextState = store.getState();
  
  // Log state change
  if (prevState !== nextState) {
    console.group(`🔄 State Change: ${action.type}`);
    console.log('Action:', action);
    console.log('Previous State:', prevState);
    console.log('Next State:', nextState);
    console.groupEnd();
    
    // Check new state for non-serializable data
    const nonSerializableState = findNonSerializableValue(nextState, 'state');
    if (nonSerializableState) {
      console.warn(
        `Non-serializable value found in state at path: ${nonSerializableState.path}`,
        {
          value: nonSerializableState.value,
          action: action.type
        }
      );
    }
  }
  
  return result;
};