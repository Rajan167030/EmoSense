import React from 'react';
import PropTypes from 'prop-types';
import ConfidenceBar from './ConfidenceBar';

const EmotionDisplay = ({ 
  emotions, 
  showScores = true,
  className = ''
}) => {
  // If no emotions are provided, show placeholder
  if (!emotions) {
    console.log('EmotionDisplay: No emotions data provided');
    return (
      <div className={`p-4 bg-gray-100 rounded-lg ${className}`}>
        <h2 className="text-xl font-bold mb-4">Detected Emotions</h2>
        <p className="text-gray-500">No emotions detected yet.</p>
      </div>
    );
  }
  
  console.log('EmotionDisplay: Received emotions data', emotions);

  // Find the emotion with the highest confidence score
  const topEmotion = Object.entries(emotions)
    .reduce((prev, current) => (prev[1] > current[1] ? prev : current), ['none', 0]);

  // Emotion colors
  const emotionColors = {
    happy: 'bg-green-500',
    sad: 'bg-blue-500',
    angry: 'bg-red-500',
    fearful: 'bg-yellow-500',
    surprised: 'bg-purple-500',
    neutral: 'bg-gray-500',
  };

  // Emotion icon mapping using emoji
  const emotionIcons = {
    happy: '😊',
    sad: '😢',
    angry: '😠',
    fearful: '😨',
    surprised: '😲',
    neutral: '😐',
  };

  return (
    <div className={`p-4 bg-gray-100 rounded-lg ${className}`}>
      <h2 className="text-xl font-bold mb-4">Detected Emotions</h2>
      
      {/* Primary emotion display */}
      <div className="flex items-center mb-4">
        <div className="text-4xl mr-3">{emotionIcons[topEmotion[0]] || '❓'}</div>
        <div>
          <div className="text-xl font-semibold">
            {topEmotion[0].charAt(0).toUpperCase() + topEmotion[0].slice(1)}
          </div>
          <div className="text-sm text-gray-600">
            {Math.round(topEmotion[1] * 100)}% confidence
          </div>
        </div>
      </div>

      {/* Confidence score bars */}
      {showScores && (
        <div className="space-y-2">
          {Object.entries(emotions).map(([emotion, score]) => (
            <ConfidenceBar
              key={emotion}
              emotion={emotion}
              score={score}
              color={emotionColors[emotion] || 'bg-gray-500'}
            />
          ))}
        </div>
      )}
    </div>
  );
};

EmotionDisplay.propTypes = {
  emotions: PropTypes.shape({
    happy: PropTypes.number,
    sad: PropTypes.number,
    angry: PropTypes.number,
    fearful: PropTypes.number,
    surprised: PropTypes.number,
    neutral: PropTypes.number,
  }),
  showScores: PropTypes.bool,
  className: PropTypes.string,
};

export default EmotionDisplay;