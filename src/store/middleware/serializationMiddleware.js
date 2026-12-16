/**
 * Redux middleware that checks actions and state for non-serializable data.
 */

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
  const nonSerializableAction = findNonSerializableValue(action, 'action');
  if (nonSerializableAction) {
    console.warn(`Non-serializable action data at ${nonSerializableAction.path} (${action.type}).`);
  }

  const prevState = store.getState();
  const result = next(action);
  const nextState = store.getState();

  if (prevState !== nextState) {
    const nonSerializableState = findNonSerializableValue(nextState, 'state');
    if (nonSerializableState) {
      console.warn(`Non-serializable state data at ${nonSerializableState.path} (${action.type}).`);
    }
  }
  
  return result;
};