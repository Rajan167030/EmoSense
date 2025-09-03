import React, { useEffect, useRef, useState } from 'react';
import * as faceapi from 'face-api.js';
import { AppProvider, useAppContext } from './context/AppContext';
import ModelManager from './services/ModelManager';
import WebcamManager from './services/WebcamManager';
import { FaceDetector, DetectionResult } from './services/FaceDetector';
import { EmotionTracker, EmotionRecord } from './services/EmotionTracker';
import EmotionVisualizer from './services/EmotionVisualizer';

// Components
import WebcamView from './components/WebcamView';
import EmotionDisplay from './components/EmotionDisplay';
import EmotionHistoryChart from './components/EmotionHistoryChart';
import ControlPanel from './components/ControlPanel';
import SettingsPanel from './components/SettingsPanel';
import LoadingScreen from './components/LoadingScreen';

// Main App Component
const AppContent = () => {
  // Hooks
  const { state, dispatch, ActionTypes } = useAppContext();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const chartCanvasRef = useRef(null);
  
  // Service instances
  const modelManagerRef = useRef(new ModelManager());
  const webcamManagerRef = useRef(new WebcamManager());
  const faceDetectorRef = useRef(new FaceDetector());
  const emotionTrackerRef = useRef(new EmotionTracker(state.settings.historyDuration));
  const emotionVisualizerRef = useRef(new EmotionVisualizer());
  
  // Initialize the application
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Initialize model manager
        const modelManager = modelManagerRef.current;
        
        // Set up event handlers
        modelManager.onLoadingStarted = () => {
          dispatch({ type: ActionTypes.SET_MODEL_LOADING });
        };
        
        modelManager.onProgressUpdate = (progress) => {
          dispatch({ type: ActionTypes.SET_MODEL_PROGRESS, payload: progress });
        };
        
        modelManager.onModelsLoaded = () => {
          dispatch({ type: ActionTypes.SET_MODEL_LOADED });
        };
        
        // Load models
        await modelManager.loadModels();
        
        // Initialize webcam after models are loaded
        if (modelManager.areModelsLoaded()) {
            window.setTimeout(() => {
                console.log('init')
                initializeWebcam()
            }, 1000)
        }
      } catch (error) {
        console.error('Error initializing app:', error);
        dispatch({ 
          type: ActionTypes.SET_MODEL_ERROR, 
          payload: 'Failed to load facial recognition models. Please refresh and try again.'
        });
      }
    };
    
    initializeApp();
    
    // Cleanup on unmount
    return () => {
      stopDetection();
      const webcamManager = webcamManagerRef.current;
      if (webcamManager.isWebcamActive()) {
        webcamManager.stopWebcam();
      }
    };
  }, [ActionTypes, dispatch]);
  
  // Initialize webcam
  const initializeWebcam = async () => {
    const webcamManager = webcamManagerRef.current;
    
    // Set up event handlers
    webcamManager.onWebcamInitialized = () => {
      dispatch({ type: ActionTypes.SET_WEBCAM_ACTIVE, payload: true });
      
      // Initialize emotion visualizer after webcam is ready
      if (canvasRef.current && chartCanvasRef.current) {
        emotionVisualizerRef.current.initialize(canvasRef.current, chartCanvasRef.current);
      }
    };
    
    webcamManager.onWebcamError = (error) => {
      console.error('Webcam error:', error);
      dispatch({ 
        type: ActionTypes.SET_WEBCAM_ERROR, 
        payload: 'Failed to access webcam. Please check permissions and try again.'
      });
    };
    
    // Try to initialize webcam
    if (videoRef.current) {
      webcamManager.initialize(videoRef.current);
    }
  };
  
  // Start face detection
  const startDetection = () => {
    const faceDetector = faceDetectorRef.current;
    const webcamManager = webcamManagerRef.current;
    const videoElement = webcamManager.getVideoElement();
    
    if (!videoElement || !webcamManager.isWebcamActive()) return;
    
    // Configure face detector
    faceDetector.initialize({
      detectionModel: 'tiny_face_detector',
      minConfidence: 0.5,
      withLandmarks: state.settings.showLandmarks,
      withExpressions: true
    });
    
    // Set detection interval from settings
    faceDetector.setDetectionInterval(state.settings.detectionInterval);
    
    // Set up event handlers
    faceDetector.onDetectionStarted = () => {
      dispatch({ type: ActionTypes.SET_DETECTION_ACTIVE, payload: true });
    };
    
    faceDetector.onDetectionStopped = () => {
      dispatch({ type: ActionTypes.SET_DETECTION_ACTIVE, payload: false });
    };
    
    faceDetector.onDetectionResult = (result) => {
      if (result && result.expressions) {
        console.log('Processing detection result with expressions:', result.expressions); // Debug log
        
        // Update state with latest detection - create a clean copy to ensure proper reactivity
        const expressionsData = {
          happy: result.expressions.happy,
          sad: result.expressions.sad,
          angry: result.expressions.angry,
          fearful: result.expressions.fearful,
          surprised: result.expressions.surprised,
          neutral: result.expressions.neutral
        };
        console.log('Setting detection results with expressions:', JSON.stringify(expressionsData));
        dispatch({ type: ActionTypes.SET_DETECTION_RESULTS, payload: {...result, expressionsData} });
        
        // Verify state update (will be seen in next render)
        console.log('State after dispatching detection results:', state.detectionResults?.expressionsData);
        
        // Draw face landmarks on canvas
        emotionVisualizerRef.current.drawDetection(result);
        
        // Track emotion data
        const emotionRecord = new EmotionRecord(expressionsData, result.timestamp);
        console.log('Created emotion record:', emotionRecord); // Debug log
        
        dispatch({ 
          type: ActionTypes.UPDATE_EMOTION_HISTORY, 
          payload: emotionRecord 
        });
        
        // Update emotion chart with the new emotion record format
        emotionVisualizerRef.current.updateEmotionChart(emotionRecord);
      } else {
        console.log('Detection result missing expressions:', result); // Debug log
      }
    };
    
    // Start detection
    faceDetector.startDetection(videoElement);
  };
  
  // Stop face detection
  const stopDetection = () => {
    const faceDetector = faceDetectorRef.current;
    if (faceDetector.isDetectionRunning()) {
      faceDetector.stopDetection();
    }
  };
  
  // Toggle detection on/off
  const handleToggleDetection = () => {
    if (state.isDetectionActive) {
      stopDetection();
    } else {
      startDetection();
    }
  };
  
  // Handle settings changes
  const handleSettingsChange = (newSettings) => {
    dispatch({ type: ActionTypes.UPDATE_SETTINGS, payload: newSettings });
    
    // Update detection interval if detection is running
    if (state.isDetectionActive) {
      faceDetectorRef.current.setDetectionInterval(newSettings.detectionInterval);
    }
    
    // Update emotion tracker history duration
    emotionTrackerRef.current.maxDataPoints = newSettings.historyDuration;
    
    // Update visualizer selected emotions
    emotionVisualizerRef.current.updateSelectedEmotions(newSettings.selectedEmotionsForChart);
  };
  
  // Toggle settings panel
  const handleToggleSettings = () => {
    dispatch({ type: ActionTypes.TOGGLE_SETTINGS_PANEL });
  };
  
  // Show loading screen if models are not loaded yet
  if (!state.isModelLoaded) {
    return <LoadingScreen progress={state.loadingProgress} message="Loading facial recognition models..." />;
  }
  
  return (
    <div className="min-h-screen bg-gray-100 text-gray-900">
      <header className="bg-blue-600 shadow-md">
        <div className="container mx-auto px-4 py-4 flex items-center">
          <img src="/assets/images/logo.png" alt="EmoSense Logo" className="h-10 w-10 mr-4" />
          <h1 className="text-2xl font-bold text-white">EmoSense</h1>
        </div>
      </header>
      
      <main className="container mx-auto p-4">
        {state.webcamError && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4">
            <p>{state.webcamError}</p>
          </div>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Webcam View */}
          <div className="md:col-span-2 bg-white rounded-lg shadow-md overflow-hidden">
            <WebcamView 
              videoRef={videoRef}
              canvasRef={canvasRef}
              showLandmarks={state.settings.showLandmarks}
              isDetectionActive={state.isDetectionActive}
            />
          </div>
          
          {/* Sidebar */}
          <div className="space-y-4">
            {/* Controls */}
            <div className="bg-white rounded-lg shadow-md p-4">
              <ControlPanel 
                isDetectionActive={state.isDetectionActive}
                isWebcamActive={state.isWebcamActive}
                onToggleDetection={handleToggleDetection}
                onOpenSettings={() => dispatch({ type: ActionTypes.TOGGLE_SETTINGS_PANEL, payload: true })}
              />
            </div>
            
            {/* Emotion Display */}
            {state.isDetectionActive && (
              <EmotionDisplay 
                emotions={state.detectionResults?.expressionsData}
                showScores={state.settings.showEmotionScores}
              />
            )}
          </div>
        </div>
        
        {/* Emotion History Chart */}
        <div className="mt-4 bg-white rounded-lg shadow-md p-4">
          <h2 className="text-xl font-bold mb-4">Emotion History</h2>
          <div className="h-64">
            <EmotionHistoryChart 
              history={state.emotionHistory}
              selectedEmotions={state.settings.selectedEmotionsForChart}
              timeRange={30}
            />
            <canvas ref={chartCanvasRef} style={{ display: 'none' }}></canvas>
          </div>
        </div>
      </main>
      
      {/* Settings Panel */}
      <SettingsPanel
        settings={state.settings}
        onSettingsChange={handleSettingsChange}
        onClose={() => dispatch({ type: ActionTypes.TOGGLE_SETTINGS_PANEL, payload: false })}
        isOpen={state.isSettingsOpen}
      />
      
      <footer className="bg-gray-200 py-4 mt-8">
        <div className="container mx-auto px-4 text-center text-sm text-gray-600">
          <p>Facial Expression Recognition App - All processing happens in your browser</p>
          <p className="text-xs mt-1">No images or data are sent to any server</p>
        </div>
      </footer>
    </div>
  );
};

// Wrap the app with the context provider
function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;