
import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useRef,
} from 'react';

import {
  loginUser,
  registerUser,
  getMe,
} from '../api/auth';

import api from '../api/axios';

const AuthContext = createContext(null);

// Initial authentication state
const initialState = {
  user: null,
  token: localStorage.getItem('token') || null,
  loading: true,
  isAuthenticated: false,
};

// Authentication reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        loading: false,
      };

    case 'LOGOUT':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
      };

    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload,
      };

    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
        token: localStorage.getItem('token'),
        isAuthenticated: true,
        loading: false,
      };

    default:
      return state;
  }
};

// Authentication Provider
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Prevent duplicate initialization in React StrictMode
  const authInitialized = useRef(false);

  // Verify saved token when application loads
  useEffect(() => {
    if (authInitialized.current) return;

    authInitialized.current = true;

    const initAuth = async () => {
      const storedToken = localStorage.getItem('token');

      // No token found
      if (!storedToken) {
        dispatch({
          type: 'SET_LOADING',
          payload: false,
        });
        return;
      }

      try {
        // Verify token with backend
        const res = await getMe();

        const user = res.data?.user || res.data;

        if (!user) {
          throw new Error('User information not found.');
        }

        dispatch({
          type: 'SET_USER',
          payload: user,
        });

      } catch (err) {
        console.error(
          'Session expired or invalid token:',
          err.response?.status || err.message
        );

        localStorage.removeItem('token');

        dispatch({
          type: 'LOGOUT',
        });
      }
    };

    initAuth();
  }, []);

  // Login
  const login = async (email, password) => {
    dispatch({
      type: 'SET_LOADING',
      payload: true,
    });

    try {
      const res = await loginUser({
        email,
        password,
      });

      const data = res.data;

      const token =
        data.token ||
        data.data?.token;

      const user =
        data.user ||
        data.data?.user ||
        { email };

      if (!token) {
        throw new Error(
          'Login successful response did not contain an authentication token.'
        );
      }

      // Save token
      localStorage.setItem('token', token);

      // Update authentication state
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: {
          user,
          token,
        },
      });

      return data;

    } catch (err) {
      dispatch({
        type: 'SET_LOADING',
        payload: false,
      });

      throw err;
    }
  };

  // Register
  const register = async (name, email, password) => {
    dispatch({
      type: 'SET_LOADING',
      payload: true,
    });

    try {
      const res = await registerUser({
        name,
        email,
        password,
      });

      dispatch({
        type: 'SET_LOADING',
        payload: false,
      });

      return res.data;

    } catch (err) {
      dispatch({
        type: 'SET_LOADING',
        payload: false,
      });

      throw err;
    }
  };

  // Logout
  const logout = () => {
    const currentToken = localStorage.getItem('token');

    // Notify backend if a token exists
    if (currentToken) {
      api.post('/auth/logout').catch((err) => {
        console.error('Backend logout notification failed:', err.message);
      });
    }

    // Clear local authentication
    localStorage.removeItem('token');

    dispatch({
      type: 'LOGOUT',
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user: state.user,
        token: state.token,
        loading: state.loading,
        isAuthenticated: state.isAuthenticated,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom authentication hook
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used within an AuthProvider'
    );
  }

  return context;
};

export default AuthContext;
