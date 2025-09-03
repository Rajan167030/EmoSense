import React, { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import Chart from 'chart.js/auto';

const EmotionHistoryChart = ({ 
  history, 
  selectedEmotions = ['happy', 'sad', 'angry', 'fearful', 'surprised'],
  timeRange = 30,
  className = '' 
}) => {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);
  
  // Emotion colors matching those in EmotionVisualizer.js
  const emotionColors = {
    happy: 'rgba(75, 192, 192, 1)',
    sad: 'rgba(54, 162, 235, 1)',
    angry: 'rgba(255, 99, 132, 1)',
    fearful: 'rgba(255, 206, 86, 1)',
    surprised: 'rgba(153, 102, 255, 1)',
    neutral: 'rgba(201, 203, 207, 1)'
  };
  
  useEffect(() => {
    // Initialize chart
    if (chartRef.current) {
      // Create or update chart
      createOrUpdateChart();
    }
    
    // Clean up
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
        chartInstance.current = null;
      }
    };
  }, [history, selectedEmotions, timeRange]);
  
  const createOrUpdateChart = () => {
    if (!chartRef.current) return;
    
    // Limit history to the specified time range
    let filteredHistory = history;
    if (history && history.length > timeRange) {
      filteredHistory = history.slice(history.length - timeRange);
    }
    
    // Prepare data for the chart
    const labels = filteredHistory ? filteredHistory.map(entry => {
      return new Date(entry.timestamp).toLocaleTimeString();
    }) : [];
    
    // Create datasets for each selected emotion
    const datasets = selectedEmotions.map(emotion => {
      const color = emotionColors[emotion];
      
      return {
        label: emotion.charAt(0).toUpperCase() + emotion.slice(1),
        data: filteredHistory ? filteredHistory.map(entry => entry.emotions[emotion]) : [],
        borderColor: color,
        backgroundColor: color.replace('1)', '0.2)'),
        fill: false,
        tension: 0.4,
        borderWidth: 2
      };
    });
    
    // Create new chart if none exists, otherwise update
    if (chartInstance.current) {
      chartInstance.current.data.labels = labels;
      chartInstance.current.data.datasets = datasets;
      chartInstance.current.update();
    } else {
      chartInstance.current = new Chart(chartRef.current, {
        type: 'line',
        data: {
          labels,
          datasets
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: {
              beginAtZero: true,
              max: 1,
              title: {
                display: true,
                text: 'Confidence'
              }
            },
            x: {
              title: {
                display: true,
                text: 'Time'
              }
            }
          },
          interaction: {
            mode: 'index',
            intersect: false
          },
          plugins: {
            title: {
              display: true,
              text: 'Emotion History'
            },
            tooltip: {
              enabled: true
            },
            legend: {
              position: 'bottom'
            }
          },
          animation: false // Disable animation for performance
        }
      });
    }
  };
  
  return (
    <div className={`w-full ${className} relative`}>
      <div className="w-full h-64">
        <canvas ref={chartRef}></canvas>
      </div>
      {(!history || history.length === 0) && (
        <div className="absolute top-0 left-0 right-0 bottom-0 flex items-center justify-center text-gray-500">
          No emotion data available yet
        </div>
      )}
    </div>
  );
};

EmotionHistoryChart.propTypes = {
  history: PropTypes.arrayOf(
    PropTypes.shape({
      timestamp: PropTypes.number.isRequired,
      emotions: PropTypes.object.isRequired
    })
  ),
  selectedEmotions: PropTypes.arrayOf(PropTypes.string),
  timeRange: PropTypes.number,
  className: PropTypes.string
};

export default EmotionHistoryChart;