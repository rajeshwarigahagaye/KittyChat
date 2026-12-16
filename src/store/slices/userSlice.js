import { createSlice } from '@reduxjs/toolkit';
import { setTokens, getTokens } from '../../utils/userSerializer';

const initialState = {
  currentUser: null,
  tokens: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.currentUser = action.payload;
      state.isAuthenticated = !!action.payload;
    },
    setUserTokens: (state, action) => {
      state.tokens = action.payload;
      // Use the enhanced setTokens function to save to localStorage
      if (action.payload) {
        setTokens(action.payload);
      }
    },
    clearUser: (state) => {
      state.currentUser = null;
      state.tokens = null;
      state.isAuthenticated = false;
      if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
        globalThis.localStorage.removeItem('tokens');
      }
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    initializeFromStorage: (state) => {
      const tokens = getTokens();
      if (tokens) {
        state.tokens = tokens;
        state.currentUser = tokens.user;
        state.isAuthenticated = !!tokens.user;
      }
    },
  },
});

export const {
  setUser,
  setUserTokens,
  clearUser,
  setLoading,
  setError,
  initializeFromStorage,
} = userSlice.actions;

export default userSlice.reducer;