import React, { createContext, useContext, useReducer, useEffect } from 'react';
import PropTypes from 'prop-types';
import AppSettings from '../services/AppSettings';

// Initial state for the application
const initialState = {
  // Model loading state
  isModelLoaded: false,
  loadingProgress: 0,
  loadingError: null,
  
  // Webcam state
  isWebcamActive: false,
  webcamError: null,
  
  // Detection state
  isDetectionActive: false,
  detectionResults: null,
  
  // Emotion tracking
  emotionHistory: [],
  
  // Settings
  settings: new AppSettings().getSettings(),
  
  // UI state
  isSettingsOpen: false
};

// Action types
const ActionTypes = {
  SET_MODEL_LOADING: 'SET_MODEL_LOADING',
  SET_MODEL_PROGRESS: 'SET_MODEL_PROGRESS',
  SET_MODEL_LOADED: 'SET_MODEL_LOADED',
  SET_MODEL_ERROR: 'SET_MODEL_ERROR',
  
  SET_WEBCAM_ACTIVE: 'SET_WEBCAM_ACTIVE',
  SET_WEBCAM_ERROR: 'SET_WEBCAM_ERROR',
  
  SET_DETECTION_ACTIVE: 'SET_DETECTION_ACTIVE',
  SET_DETECTION_RESULTS: 'SET_DETECTION_RESULTS',
  
  UPDATE_EMOTION_HISTORY: 'UPDATE_EMOTION_HISTORY',
  CLEAR_EMOTION_HISTORY: 'CLEAR_EMOTION_HISTORY',
  
  UPDATE_SETTINGS: 'UPDATE_SETTINGS',
  TOGGLE_SETTINGS_PANEL: 'TOGGLE_SETTINGS_PANEL'
};

// Reducer function
function appReducer(state, action) {
  switch (action.type) {
    case ActionTypes.SET_MODEL_LOADING:
      return { ...state, isModelLoaded: false, loadingProgress: 0 };
      
    case ActionTypes.SET_MODEL_PROGRESS:
      return { ...state, loadingProgress: action.payload };
      
    case ActionTypes.SET_MODEL_LOADED:
      return { ...state, isModelLoaded: true, loadingProgress: 100 };
      
    case ActionTypes.SET_MODEL_ERROR:
      return { ...state, loadingError: action.payload };
      
    case ActionTypes.SET_WEBCAM_ACTIVE:
      return { ...state, isWebcamActive: action.payload };
      
    case ActionTypes.SET_WEBCAM_ERROR:
      return { ...state, webcamError: action.payload };
      
    case ActionTypes.SET_DETECTION_ACTIVE:
      return { ...state, isDetectionActive: action.payload };
      
    case ActionTypes.SET_DETECTION_RESULTS:
      console.log('AppContext: Processing SET_DETECTION_RESULTS with payload:', action.payload);
      console.log('AppContext: Expressions in payload:', action.payload?.expressions);
      const newState = { ...state, detectionResults: action.payload };
      console.log('AppContext: Updated state.detectionResults:', newState.detectionResults);
      return newState;
      
    case ActionTypes.UPDATE_EMOTION_HISTORY:
      // Add new emotion data to history while keeping within historyDuration limit
      const newHistory = [...state.emotionHistory, action.payload];
      if (newHistory.length > state.settings.historyDuration) {
        // Remove oldest entries if exceeding max data points
        return { 
          ...state, 
          emotionHistory: newHistory.slice(newHistory.length - state.settings.historyDuration) 
        };
      }
      return { ...state, emotionHistory: newHistory };
      
    case ActionTypes.CLEAR_EMOTION_HISTORY:
      return { ...state, emotionHistory: [] };
      
    case ActionTypes.UPDATE_SETTINGS:
      // Save settings to localStorage
      const appSettings = new AppSettings();
      appSettings.save(action.payload);
      return { ...state, settings: action.payload };
      
    case ActionTypes.TOGGLE_SETTINGS_PANEL:
      return { ...state, isSettingsOpen: action.payload !== undefined ? action.payload : !state.isSettingsOpen };
      
    default:
      return state;
  }
}

// Create context
const AppContext = createContext();

// Provider component
export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);
  
  // Load settings from localStorage on initialization
  useEffect(() => {
    const appSettings = new AppSettings();
    const savedSettings = appSettings.load();
    dispatch({ type: ActionTypes.UPDATE_SETTINGS, payload: savedSettings });
  }, []);
  
  return (
    <AppContext.Provider value={{ state, dispatch, ActionTypes }}>
      {children}
    </AppContext.Provider>
  );
};

AppProvider.propTypes = {
  children: PropTypes.node.isRequired
};

// Custom hook for using the app context
export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

export default AppContext;