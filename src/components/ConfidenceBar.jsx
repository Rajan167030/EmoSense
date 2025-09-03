import React from 'react';
import PropTypes from 'prop-types';

const ConfidenceBar = ({ emotion, score, color }) => {
  // Format confidence score as percentage
  const percentage = Math.round(score * 100);
  
  // Capitalize first letter of emotion name
  const emotionName = emotion.charAt(0).toUpperCase() + emotion.slice(1);
  
  return (
    <div className="confidence-bar">
      <div className="flex justify-between items-center mb-1">
        <span className="text-sm font-medium">{emotionName}</span>
        <span className="text-sm font-medium">{percentage}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <div 
          className={`h-2.5 rounded-full ${color}`} 
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
};

ConfidenceBar.propTypes = {
  emotion: PropTypes.string.isRequired,
  score: PropTypes.number.isRequired,
  color: PropTypes.string.isRequired,
};

export default ConfidenceBar;