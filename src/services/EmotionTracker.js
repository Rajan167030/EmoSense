/**
 * EmotionTracker.js
 * Tracks emotion data over time and provides history management
 */

class EmotionRecord {
  constructor(emotions = null, timestamp = Date.now()) {
    this.timestamp = timestamp;
    this.emotions = emotions || {
      happy: 0,
      sad: 0,
      angry: 0,
      fearful: 0,
      surprised: 0,
      neutral: 0
    };
  }
}

class TimeSeries {
  constructor() {
    this.timestamps = [];
    this.values = [];
  }
  
  /**
   * Add data point to time series
   * @param {number} timestamp - Timestamp
   * @param {number} value - Value
   */
  addDataPoint(timestamp, value) {
    this.timestamps.push(timestamp);
    this.values.push(value);
  }
  
  /**
   * Clear all data points
   */
  clear() {
    this.timestamps = [];
    this.values = [];
  }
}

class EmotionTracker {
  constructor(maxDataPoints = 100) {
    this.history = [];
    this.maxDataPoints = maxDataPoints;
    
    // Event listeners
    this.onHistoryUpdated = null;
  }
  
  /**
   * Add emotion data to history
   * @param {EmotionRecord} emotionData - Emotion data record
   */
  addEmotionData(emotionData) {
    this.history.push(emotionData);
    
    // Remove oldest entries if exceeding max data points
    if (this.history.length > this.maxDataPoints) {
      this.history.shift();
    }
    
    if (this.onHistoryUpdated) {
      this.onHistoryUpdated(this.history);
    }
  }
  
  /**
   * Get all emotion history
   * @returns {EmotionRecord[]} Array of emotion records
   */
  getEmotionHistory() {
    return this.history;
  }
  
  /**
   * Get time series data for a specific emotion
   * @param {string} emotionType - Emotion type (happy, sad, etc.)
   * @returns {TimeSeries} Time series data
   */
  getEmotionByType(emotionType) {
    const timeSeries = new TimeSeries();
    
    this.history.forEach(record => {
      if (record.emotions && record.emotions[emotionType] !== undefined) {
        timeSeries.addDataPoint(record.timestamp, record.emotions[emotionType]);
      }
    });
    
    return timeSeries;
  }
  
  /**
   * Clear emotion history
   */
  clearHistory() {
    this.history = [];
    if (this.onHistoryUpdated) {
      this.onHistoryUpdated(this.history);
    }
  }
}

export { EmotionTracker, EmotionRecord, TimeSeries };