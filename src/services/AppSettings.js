/**
 * AppSettings.js
 * Manages application settings and preferences
 */
class AppSettings {
  constructor() {
    // Default settings
    this.defaultSettings = {
      detectionInterval: 66, // ~15 FPS
      historyDuration: 100, // Number of data points to keep in history
      showLandmarks: true,
      showEmotionScores: true,
      selectedEmotionsForChart: ['happy', 'sad', 'angry', 'fearful', 'surprised']
    };
    
    // Initialize with default or saved settings
    this.settings = this.load();
  }
  
  /**
   * Save settings to local storage
   * @param {Object} newSettings - New settings to save (optional)
   */
  save(newSettings = null) {
    if (newSettings) {
      this.settings = { ...this.settings, ...newSettings };
    }
    
    try {
      localStorage.setItem('facialRecognitionSettings', JSON.stringify(this.settings));
    } catch (error) {
      console.error('Error saving settings:', error);
    }
    
    return this.settings;
  }
  
  /**
   * Load settings from local storage
   * @returns {Object} Current settings
   */
  load() {
    try {
      const savedSettings = localStorage.getItem('facialRecognitionSettings');
      
      if (savedSettings) {
        return { ...this.defaultSettings, ...JSON.parse(savedSettings) };
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
    
    return { ...this.defaultSettings };
  }
  
  /**
   * Reset settings to default
   * @returns {Object} Default settings
   */
  reset() {
    this.settings = { ...this.defaultSettings };
    this.save();
    return this.settings;
  }
  
  /**
   * Get current settings
   * @returns {Object} Current settings
   */
  getSettings() {
    return { ...this.settings };
  }
  
  /**
   * Update specific setting
   * @param {string} key - Setting key
   * @param {any} value - Setting value
   * @returns {Object} Updated settings
   */
  updateSetting(key, value) {
    if (key in this.settings) {
      this.settings[key] = value;
      this.save();
    }
    return this.settings;
  }
}

export default AppSettings;