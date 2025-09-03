/**
 * EmotionVisualizer.js
 * Handles drawing face landmarks and updating emotion charts
 */
import Chart from 'chart.js/auto';

class EmotionVisualizer {
  constructor() {
    this.canvasElement = null;
    this.chartElement = null;
    this.chart = null;
    this.selectedEmotions = ['happy', 'sad', 'angry', 'fearful', 'surprised'];
    this.emotionColors = {
      happy: 'rgba(75, 192, 192, 1)',
      sad: 'rgba(54, 162, 235, 1)',
      angry: 'rgba(255, 99, 132, 1)',
      fearful: 'rgba(255, 206, 86, 1)',
      surprised: 'rgba(153, 102, 255, 1)',
      neutral: 'rgba(201, 203, 207, 1)'
    };
  }
  
  /**
   * Initialize visualizer with canvas and chart elements
   * @param {HTMLCanvasElement} canvasElement - Canvas for face visualization
   * @param {HTMLCanvasElement} chartElement - Canvas for emotion chart
   */
  initialize(canvasElement, chartElement) {
    this.canvasElement = canvasElement;
    this.chartElement = chartElement;
    
    if (this.chartElement) {
      this.createEmotionChart();
    }
  }
  
  /**
   * Draw face detection results on canvas
   * @param {DetectionResult} detection - Detection result
   */
  drawDetection(detection) {
    if (!this.canvasElement || !detection) return;
    
    const context = this.canvasElement.getContext('2d');
    const { width, height } = this.canvasElement;
    
    // Clear canvas
    this.clearCanvas();
    
    // Draw face box
    if (detection.faceBox) {
      context.strokeStyle = '#30FF30';
      context.lineWidth = 2;
      context.strokeRect(
        detection.faceBox.x,
        detection.faceBox.y,
        detection.faceBox.width,
        detection.faceBox.height
      );
    }
    
    // Draw landmarks
    if (detection.landmarks && detection.landmarks.positions) {
      // Draw all landmarks as dots
      context.fillStyle = '#30FF30';
      detection.landmarks.positions.forEach(point => {
        context.beginPath();
        context.arc(point.x, point.y, 2, 0, 2 * Math.PI);
        context.fill();
      });
      
      // Draw lines for specific features
      const features = [
        'jawOutline',
        'nose',
        'mouth',
        'leftEye',
        'rightEye',
        'leftEyeBrow',
        'rightEyeBrow'
      ];
      
      features.forEach(feature => {
        const points = detection.landmarks.getLandmarksByFeature(feature);
        if (!points || points.length === 0) return;
        
        context.beginPath();
        context.moveTo(points[0].x, points[0].y);
        
        for (let i = 1; i < points.length; i++) {
          context.lineTo(points[i].x, points[i].y);
        }
        
        if (['leftEye', 'rightEye', 'mouth'].includes(feature)) {
          context.closePath();
        }
        
        context.strokeStyle = '#30FF30';
        context.lineWidth = 1;
        context.stroke();
      });
    }
  }
  
  /**
   * Update emotion chart with new data
   * @param {EmotionRecord} emotionData - Emotion record
   */
  updateEmotionChart(emotionData) {
    if (!this.chart || !emotionData || !emotionData.emotions) return;
    
    // Format time for display
    const timeString = new Date(emotionData.timestamp).toLocaleTimeString();
    
    // Add new data point
    this.chart.data.labels.push(timeString);
    
    // Add data for each selected emotion
    this.selectedEmotions.forEach((emotion, index) => {
      if (this.chart.data.datasets[index]) {
        this.chart.data.datasets[index].data.push(
          emotionData.emotions[emotion]
        );
      }
    });
    
    // Limit the number of data points shown
    const maxVisiblePoints = 30;
    if (this.chart.data.labels.length > maxVisiblePoints) {
      this.chart.data.labels.shift();
      this.chart.data.datasets.forEach(dataset => dataset.data.shift());
    }
    
    // Update chart
    this.chart.update('none'); // Disable animations for performance
  }
  
  /**
   * Create emotion history chart
   */
  createEmotionChart() {
    if (!this.chartElement) return;
    
    const ctx = this.chartElement.getContext('2d');
    
    // Create datasets for selected emotions
    const datasets = this.selectedEmotions.map(emotion => ({
      label: emotion.charAt(0).toUpperCase() + emotion.slice(1),
      data: [],
      borderColor: this.emotionColors[emotion],
      backgroundColor: this.emotionColors[emotion].replace('1)', '0.2)'),
      fill: false,
      tension: 0.4,
      borderWidth: 2
    }));
    
    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: [],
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
  
  /**
   * Update selected emotions for chart
   * @param {string[]} emotions - Selected emotions
   */
  updateSelectedEmotions(emotions) {
    this.selectedEmotions = emotions;
    
    if (this.chart) {
      // Replace datasets with new selection
      this.chart.data.datasets = emotions.map(emotion => ({
        label: emotion.charAt(0).toUpperCase() + emotion.slice(1),
        data: [],
        borderColor: this.emotionColors[emotion],
        backgroundColor: this.emotionColors[emotion].replace('1)', '0.2)'),
        fill: false,
        tension: 0.4,
        borderWidth: 2
      }));
      
      // Clear data
      this.chart.data.labels = [];
      this.chart.update();
    }
  }
  
  /**
   * Clear canvas
   */
  clearCanvas() {
    if (!this.canvasElement) return;
    
    const context = this.canvasElement.getContext('2d');
    context.clearRect(0, 0, this.canvasElement.width, this.canvasElement.height);
  }
}

export default EmotionVisualizer;