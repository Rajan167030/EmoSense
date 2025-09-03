import React from 'react';
import PropTypes from 'prop-types';

const ControlPanel = ({
  isDetectionActive = false,
  isWebcamActive = false,
  onToggleDetection,
  onOpenSettings,
  className = ''
}) => {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {/* Start/Stop button */}
      <button
        onClick={onToggleDetection}
        disabled={!isWebcamActive}
        className={`
          px-4 py-2 rounded-lg font-medium flex items-center
          ${isDetectionActive
            ? 'bg-red-500 hover:bg-red-600 text-white'
            : 'bg-green-500 hover:bg-green-600 text-white'
          }
          ${!isWebcamActive ? 'opacity-50 cursor-not-allowed' : ''}
          transition-colors duration-200
        `}
      >
        {isDetectionActive ? (
          <>
            <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <rect x="6" y="6" width="12" height="12" strokeWidth="2" />
            </svg>
            Stop Detection
          </>
        ) : (
          <>
            <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Start Detection
          </>
        )}
      </button>

      {/* Settings button */}
      <button
        onClick={onOpenSettings}
        className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg font-medium flex items-center transition-colors duration-200"
      >
        <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        Settings
      </button>

      {/* Webcam status indicator */}
      {!isWebcamActive && (
        <div className="px-4 py-2 bg-yellow-100 text-yellow-800 rounded-lg flex items-center">
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          Webcam not available
        </div>
      )}
    </div>
  );
};

ControlPanel.propTypes = {
  isDetectionActive: PropTypes.bool,
  isWebcamActive: PropTypes.bool,
  onToggleDetection: PropTypes.func.isRequired,
  onOpenSettings: PropTypes.func.isRequired,
  className: PropTypes.string
};

export default ControlPanel;