import React from 'react';
import PropTypes from 'prop-types';

const LoadingScreen = ({ progress = 0, message = 'Loading models...' }) => {
  // Format progress as percentage
  const percentage = Math.min(100, Math.max(0, Math.round(progress)));
  
  return (
    <div className="fixed inset-0 bg-gray-900 flex flex-col items-center justify-center z-50 text-white">
      <div className="text-center p-4 max-w-md">
        <img src="/assets/images/logo.png" alt="EmoSense Logo" className="h-16 w-16 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-4">EmoSense</h2>
        <p className="mb-6">{message}</p>
        
        {/* Progress bar */}
        <div className="w-full bg-gray-700 rounded-full h-4 mb-2">
          <div 
            className="bg-blue-500 h-4 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${percentage}%` }}
          ></div>
        </div>
        <p className="text-sm text-gray-300">{percentage}% complete</p>
        
        {/* Loading animation */}
        <div className="mt-8 flex justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
        
        {/* Tips */}
        <div className="mt-8 text-sm text-gray-400">
          <p>This application will request access to your webcam</p>
          <p>All processing happens directly in your browser</p>
          <p>No images or data are sent to any server</p>
        </div>
      </div>
    </div>
  );
};

LoadingScreen.propTypes = {
  progress: PropTypes.number,
  message: PropTypes.string
};

export default LoadingScreen;