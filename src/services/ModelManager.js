/**
 * ModelManager.js
 * Handles loading and management of face-api.js models for facial expression recognition
 */
import * as faceapi from 'face-api.js';

class ModelManager {
  constructor() {
    this.modelsLoaded = false;
    this.loadingProgress = 0;
    this.modelPaths = {
      tinyFaceDetector: '/models/tiny_face_detector_model-weights_manifest.json',
      faceLandmark68: '/models/face_landmark_68_model-weights_manifest.json',
      faceExpression: '/models/face_expression_model-weights_manifest.json'
    };
    
    // Event listeners
    this.onLoadingStarted = null;
    this.onProgressUpdate = null;
    this.onModelsLoaded = null;
  }
  
  /**
   * Load all required face-api.js models
   */
  async loadModels() {
    if (this.onLoadingStarted) this.onLoadingStarted();
    
    try {
      // Set up Promise for each model
      const promises = [
        faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
        faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
        faceapi.nets.faceExpressionNet.loadFromUri('/models')
      ];
      
      // Create a counter for loaded models
      let loadedCount = 0;
      
      // Load models sequentially for better progress tracking
      for (const promise of promises) {
        await promise;
        loadedCount++;
        this.loadingProgress = (loadedCount / promises.length) * 100;
        
        if (this.onProgressUpdate) {
          this.onProgressUpdate(this.loadingProgress);
        }
      }
      
      this.modelsLoaded = true;
      if (this.onModelsLoaded) this.onModelsLoaded();
      
      return true;
    } catch (error) {
      console.error('Error loading face-api.js models:', error);
      return false;
    }
  }
  
  /**
   * Get the current loading progress
   * @returns {number} Progress percentage (0-100)
   */
  getLoadingProgress() {
    return this.loadingProgress;
  }
  
  /**
   * Check if models are loaded
   * @returns {boolean} True if models are loaded
   */
  areModelsLoaded() {
    return this.modelsLoaded;
  }
}

export default ModelManager;