/**
 * WebcamManager.js
 * Handles webcam access, permissions and stream management
 */
class WebcamManager {
  constructor() {
    this.videoElement = null;
    this.stream = null;
    this.isActive = false;
    
    // Event listeners
    this.onWebcamInitialized = null;
    this.onWebcamError = null;
  }
  
  /**
   * Initialize webcam manager with video element
   * @param {HTMLVideoElement} videoElement - The video element to display webcam feed
   * @returns {Promise} Promise resolving when webcam is initialized
   */
  async initialize(videoElement) {
    this.videoElement = videoElement;
    return this.startWebcam();
  }
  
  /**
   * Start webcam stream
   * @returns {Promise} Promise resolving when webcam starts
   */
  async startWebcam() {
    try {
      // Request camera permissions with video only
      const constraints = {
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        },
        audio: false
      };
      
      this.stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      if (this.videoElement) {
        this.videoElement.srcObject = this.stream;
        
        // Wait for video to be ready
        await new Promise(resolve => {
          this.videoElement.onloadedmetadata = () => {
            this.isActive = true;
            resolve();
          };
        });
        
        if (this.onWebcamInitialized) this.onWebcamInitialized();
        return true;
      }
    } catch (error) {
      console.error('Error accessing webcam:', error);
      if (this.onWebcamError) this.onWebcamError(error);
      return false;
    }
  }
  
  /**
   * Stop webcam stream
   */
  stopWebcam() {
    if (this.stream) {
      const tracks = this.stream.getTracks();
      tracks.forEach(track => track.stop());
      this.stream = null;
    }
    
    if (this.videoElement) {
      this.videoElement.srcObject = null;
    }
    
    this.isActive = false;
  }
  
  /**
   * Get video element with webcam feed
   * @returns {HTMLVideoElement} Video element
   */
  getVideoElement() {
    return this.videoElement;
  }
  
  /**
   * Check if webcam is active
   * @returns {boolean} True if webcam is active
   */
  isWebcamActive() {
    return this.isActive;
  }
}

export default WebcamManager;