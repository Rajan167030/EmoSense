import React, { useRef, useEffect } from 'react';
import PropTypes from 'prop-types';

const WebcamView = ({ 
  videoRef,
  canvasRef,
  showLandmarks = true,
  isDetectionActive = false,
  width = 640,
  height = 480,
}) => {
  const containerRef = useRef(null);

  // Adjust canvas size based on container size for responsive design
  useEffect(() => {
    const resizeCanvas = () => {
      if (!canvasRef.current || !videoRef.current || !containerRef.current) return;
      
      const videoWidth = videoRef.current.videoWidth;
      const videoHeight = videoRef.current.videoHeight;
      
      if (videoWidth === 0 || videoHeight === 0) return;
      
      // Get container dimensions
      const containerWidth = containerRef.current.clientWidth;
      const scale = containerWidth / videoWidth;
      
      // Set video dimensions
      videoRef.current.width = containerWidth;
      videoRef.current.height = videoHeight * scale;
      
      // Set canvas dimensions to match video
      canvasRef.current.width = videoRef.current.width;
      canvasRef.current.height = videoRef.current.height;
    };

    // Initial resize
    resizeCanvas();
    
    // Add resize listener
    window.addEventListener('resize', resizeCanvas);
    
    // Clean up
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [canvasRef, videoRef]);

  return (
    <div className="relative w-full" ref={containerRef}>
      {/* Video element to show webcam feed */}
      <video
        ref={videoRef}
        className="w-full"
        autoPlay
        muted
        playsInline
        width={width}
        height={height}
      />
      
      {/* Canvas for drawing facial landmarks */}
      {showLandmarks && (
        <canvas
          ref={canvasRef}
          className="absolute top-0 left-0 w-full h-full"
          width={width}
          height={height}
        />
      )}
      
      {/* Indicator when detection is active */}
      {isDetectionActive && (
        <div className="absolute top-2 right-2 flex items-center">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse mr-2"></div>
          <span className="text-xs text-white bg-black bg-opacity-50 px-2 py-1 rounded">
            Detection Active
          </span>
        </div>
      )}
    </div>
  );
};

WebcamView.propTypes = {
  videoRef: PropTypes.object.isRequired,
  canvasRef: PropTypes.object.isRequired,
  showLandmarks: PropTypes.bool,
  isDetectionActive: PropTypes.bool,
  width: PropTypes.number,
  height: PropTypes.number,
};

export default WebcamView;