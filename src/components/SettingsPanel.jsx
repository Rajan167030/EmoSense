import React, { useState } from 'react';
import PropTypes from 'prop-types';

const SettingsPanel = ({ 
  settings, 
  onSettingsChange,
  onClose,
  isOpen = false,
  className = '' 
}) => {
  const [localSettings, setLocalSettings] = useState({ ...settings });
  
  // All available emotions that can be selected
  const availableEmotions = [
    { id: 'happy', label: 'Happiness' },
    { id: 'sad', label: 'Sadness' },
    { id: 'angry', label: 'Anger' },
    { id: 'fearful', label: 'Fear' },
    { id: 'surprised', label: 'Surprise' },
    { id: 'neutral', label: 'Neutral' }
  ];
  
  // Handle input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // Handle different input types
    if (type === 'checkbox') {
      setLocalSettings({ ...localSettings, [name]: checked });
    } else if (name === 'detectionInterval') {
      // Convert to number and ensure it's within range
      const numValue = parseInt(value, 10);
      setLocalSettings({ 
        ...localSettings, 
        [name]: Math.max(33, Math.min(numValue, 1000)) 
      });
    } else {
      setLocalSettings({ ...localSettings, [name]: value });
    }
  };
  
  // Handle emotion selection
  const handleEmotionToggle = (emotionId) => {
    let updatedEmotions;
    
    if (localSettings.selectedEmotionsForChart.includes(emotionId)) {
      // Remove emotion if already selected
      updatedEmotions = localSettings.selectedEmotionsForChart.filter(id => id !== emotionId);
    } else {
      // Add emotion if not already selected
      updatedEmotions = [...localSettings.selectedEmotionsForChart, emotionId];
    }
    
    // Ensure at least one emotion is selected
    if (updatedEmotions.length > 0) {
      setLocalSettings({
        ...localSettings,
        selectedEmotionsForChart: updatedEmotions
      });
    }
  };
  
  // Save settings
  const handleSave = () => {
    onSettingsChange(localSettings);
    onClose();
  };
  
  // Reset to default settings
  const handleReset = () => {
    const defaultSettings = {
      detectionInterval: 66, // ~15 FPS
      historyDuration: 100,
      showLandmarks: true,
      showEmotionScores: true,
      selectedEmotionsForChart: ['happy', 'sad', 'angry', 'fearful', 'surprised']
    };
    
    setLocalSettings(defaultSettings);
  };
  
  if (!isOpen) return null;
  
  return (
    <div className={`fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 ${className}`}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4 overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-bold">Settings</h2>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="p-4 max-h-[70vh] overflow-y-auto">
          {/* Detection Settings */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3">Detection Settings</h3>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Detection Speed (ms between frames)
              </label>
              <div className="flex items-center">
                <input
                  type="range"
                  name="detectionInterval"
                  min="33"
                  max="1000"
                  step="33"
                  value={localSettings.detectionInterval}
                  onChange={handleChange}
                  className="w-full"
                />
                <span className="ml-2 text-sm text-gray-600 w-12">
                  {localSettings.detectionInterval}ms
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Lower values = more frequent updates but higher CPU usage
              </p>
            </div>
            
            <div className="flex items-center mb-4">
              <input
                type="checkbox"
                id="showLandmarks"
                name="showLandmarks"
                checked={localSettings.showLandmarks}
                onChange={handleChange}
                className="h-4 w-4 text-blue-600 rounded"
              />
              <label htmlFor="showLandmarks" className="ml-2 text-sm">
                Show facial landmarks
              </label>
            </div>
          </div>
          
          {/* Display Settings */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3">Display Settings</h3>
            
            <div className="flex items-center mb-4">
              <input
                type="checkbox"
                id="showEmotionScores"
                name="showEmotionScores"
                checked={localSettings.showEmotionScores}
                onChange={handleChange}
                className="h-4 w-4 text-blue-600 rounded"
              />
              <label htmlFor="showEmotionScores" className="ml-2 text-sm">
                Show emotion confidence scores
              </label>
            </div>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                History data points to track
              </label>
              <div className="flex items-center">
                <input
                  type="range"
                  name="historyDuration"
                  min="30"
                  max="300"
                  step="10"
                  value={localSettings.historyDuration}
                  onChange={handleChange}
                  className="w-full"
                />
                <span className="ml-2 text-sm text-gray-600 w-12">
                  {localSettings.historyDuration}
                </span>
              </div>
            </div>
            
            <div className="mb-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Emotions to display in chart
              </label>
              <div className="grid grid-cols-2 gap-2 mt-1">
                {availableEmotions.map(emotion => (
                  <div key={emotion.id} className="flex items-center">
                    <input
                      type="checkbox"
                      id={`emotion-${emotion.id}`}
                      checked={localSettings.selectedEmotionsForChart.includes(emotion.id)}
                      onChange={() => handleEmotionToggle(emotion.id)}
                      className="h-4 w-4 text-blue-600 rounded"
                      disabled={
                        localSettings.selectedEmotionsForChart.length === 1 && 
                        localSettings.selectedEmotionsForChart.includes(emotion.id)
                      }
                    />
                    <label htmlFor={`emotion-${emotion.id}`} className="ml-2 text-sm">
                      {emotion.label}
                    </label>
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                At least one emotion must be selected
              </p>
            </div>
          </div>
        </div>
        
        <div className="flex justify-between p-4 border-t bg-gray-50">
          <button
            onClick={handleReset}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Reset to Defaults
          </button>
          <div className="space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

SettingsPanel.propTypes = {
  settings: PropTypes.shape({
    detectionInterval: PropTypes.number,
    historyDuration: PropTypes.number,
    showLandmarks: PropTypes.bool,
    showEmotionScores: PropTypes.bool,
    selectedEmotionsForChart: PropTypes.arrayOf(PropTypes.string)
  }).isRequired,
  onSettingsChange: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
  isOpen: PropTypes.bool,
  className: PropTypes.string
};

export default SettingsPanel;