/**
 * FaceDetector.js
 * Handles face detection and emotion classification using face-api.js
 */
import * as faceapi from 'face-api.js';

class DetectionOptions {
  constructor() {
    this.detectionModel = 'tiny_face_detector';
    this.minConfidence = 0.5;
    this.maxResults = 1;
    this.withLandmarks = true;
    this.withExpressions = true;
  }
}

class DetectionResult {
  constructor(rawDetection) {
    if (!rawDetection) {
      this.faceBox = null;
      this.landmarks = null;
      this.expressions = null;
      this.timestamp = Date.now();
      return;
    }
    
    // Extract face box
    this.faceBox = {
      x: rawDetection.detection.box.x,
      y: rawDetection.detection.box.y,
      width: rawDetection.detection.box.width,
      height: rawDetection.detection.box.height
    };
    
    // Extract landmarks
    this.landmarks = {
      positions: rawDetection.landmarks.positions,
      getLandmarksByFeature: (feature) => {
        switch (feature) {
          case 'jawOutline':
            return rawDetection.landmarks.getJawOutline();
          case 'nose':
            return rawDetection.landmarks.getNose();
          case 'mouth':
            return rawDetection.landmarks.getMouth();
          case 'leftEye':
            return rawDetection.landmarks.getLeftEye();
          case 'rightEye':
            return rawDetection.landmarks.getRightEye();
          case 'leftEyeBrow':
            return rawDetection.landmarks.getLeftEyeBrow();
          case 'rightEyeBrow':
            return rawDetection.landmarks.getRightEyeBrow();
          default:
            return [];
        }
      }
    };
    
    // Extract expressions
    this.expressions = {
      happy: rawDetection.expressions.happy,
      sad: rawDetection.expressions.sad,
      angry: rawDetection.expressions.angry,
      fearful: rawDetection.expressions.fearful,
      surprised: rawDetection.expressions.surprised,
      neutral: rawDetection.expressions.neutral,
      
      // Get emotion with highest confidence
      getTopEmotion: () => {
        return Object.entries(rawDetection.expressions)
          .reduce((prev, current) => 
            (prev[1] > current[1]) ? prev : current
          )[0];
      },
      
      // Get confidence score for specific emotion
      getConfidenceForEmotion: (emotion) => {
        return rawDetection.expressions[emotion] || 0;
      }
    };
    
    this.timestamp = Date.now();
  }
}

class FaceDetector {
  constructor() {
    this.detectionOptions = new DetectionOptions();
    this.lastDetectionTime = 0;
    this.detectionInterval = 1000 / 15; // 15 FPS by default
    this.isRunning = false;
    this.detectionLoop = null;
    
    // Event listeners
    this.onDetectionStarted = null;
    this.onDetectionStopped = null;
    this.onDetectionResult = null;
  }
  
  /**
   * Initialize face detector with options
   * @param {DetectionOptions} options - Detection configuration
   */
  initialize(options = {}) {
    if (options) {
      this.detectionOptions = { ...this.detectionOptions, ...options };
    }
  }
  
  /**
   * Start face detection loop
   * @param {HTMLVideoElement} videoElement - Video element with webcam feed
   */
  startDetection(videoElement) {
    if (this.isRunning) return;
    
    this.isRunning = true;
    if (this.onDetectionStarted) this.onDetectionStarted();
    
    const detectFace = async (timestamp) => {
      if (!this.isRunning) return;
      
      // Only run detection if enough time has passed
      if (timestamp - this.lastDetectionTime >= this.detectionInterval) {
        const detectionResults = await this.detectFace(videoElement);
        
        if (this.onDetectionResult && detectionResults) {
          this.onDetectionResult(detectionResults);
        }
        
        this.lastDetectionTime = timestamp;
      }
      
      this.detectionLoop = requestAnimationFrame(detectFace);
    };
    
    this.detectionLoop = requestAnimationFrame(detectFace);
  }
  
  /**
   * Stop face detection loop
   */
  stopDetection() {
    this.isRunning = false;
    
    if (this.detectionLoop) {
      cancelAnimationFrame(this.detectionLoop);
      this.detectionLoop = null;
    }
    
    if (this.onDetectionStopped) this.onDetectionStopped();
  }
  
  /**
   * Set detection interval (frame rate)
   * @param {number} interval - Interval between detections in milliseconds
   */
  setDetectionInterval(interval) {
    this.detectionInterval = interval;
  }
  
  /**
   * Detect face in video element
   * @param {HTMLVideoElement} videoElement - Video element with webcam feed
   * @returns {Promise<DetectionResult>} Detection result
   */
  async detectFace(videoElement) {
    if (!videoElement || videoElement.paused || videoElement.ended) {
      return null;
    }
    
    try {
      let detectionOptions;
      
      if (this.detectionOptions.detectionModel === 'tiny_face_detector') {
        detectionOptions = new faceapi.TinyFaceDetectorOptions({
          inputSize: 416,
          scoreThreshold: this.detectionOptions.minConfidence
        });
      } else {
        detectionOptions = new faceapi.SsdMobilenetv1Options({
          minConfidence: this.detectionOptions.minConfidence,
          maxResults: this.detectionOptions.maxResults
        });
      }
      
      // Perform detection with options
      const rawDetections = await faceapi
        .detectAllFaces(videoElement, detectionOptions)
        .withFaceLandmarks()
        .withFaceExpressions();
      
      if (rawDetections && rawDetections.length > 0) {
        // Get the detection with highest confidence (usually the largest/closest face)
        const result = new DetectionResult(rawDetections[0]);
        console.log('Detection result:', result); // Debug log
        return result;
      } else {
        console.log('No faces detected'); // Debug log
        return null;
      }
    } catch (error) {
      console.error('Error in face detection:', error);
      return null;
    }
  }
  
  /**
   * Check if detection is running
   * @returns {boolean} True if detection is running
   */
  isDetectionRunning() {
    return this.isRunning;
  }
}

export { FaceDetector, DetectionOptions, DetectionResult };