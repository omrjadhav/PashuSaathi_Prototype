import React, { useState, useRef } from 'react';

function App() {
  const [uploadedImage, setUploadedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [predictionResult, setPredictionResult] = useState(null);
  const [error, setError] = useState(null);
  const [showCamera, setShowCamera] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [workflowType, setWorkflowType] = useState(null); // 'casual' or 'flw'
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const handleFileSelect = (file) => {
    if (file && file.type.startsWith('image/')) {
      setUploadedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    handleFileSelect(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFileSelect(file);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleGenerateOutput = async () => {
    const imageToProcess = capturedImage || uploadedImage;
    if (!imageToProcess) return;
    
    setIsLoading(true);
    setError(null);
    setPredictionResult(null);
    
    try {
      const formData = new FormData();
      formData.append('image', imageToProcess);
      
      const response = await fetch('http://127.0.0.1:5000/predict', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      
      if (result.error) {
        throw new Error(result.error);
      }
      
      setPredictionResult(result);
      setShowResults(true);
      
      // If FLW workflow, show feedback form after results
      if (workflowType === 'flw') {
        setShowFeedback(true);
      }
    } catch (err) {
      console.error('Prediction failed:', err);
      setError('Prediction failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setUploadedImage(null);
    setImagePreview(null);
    setShowResults(false);
    setPredictionResult(null);
    setError(null);
    setIsLoading(false);
    setShowCamera(false);
    setCapturedImage(null);
    setWorkflowType(null);
    setShowFeedback(false);
    setFeedback('');
    setFeedbackSubmitted(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    // Stop camera if running
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject;
      const tracks = stream.getTracks();
      tracks.forEach(track => track.stop());
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment', // Use back camera if available
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setShowCamera(true);
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError('Unable to access camera. Please check permissions.');
    }
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      const context = canvas.getContext('2d');
      
      // Set canvas size to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      // Draw video frame to canvas
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Convert canvas to blob
      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], 'captured-image.jpg', { type: 'image/jpeg' });
          setCapturedImage(file);
          setImagePreview(URL.createObjectURL(blob));
          setShowCamera(false);
          
          // Stop camera
          const stream = video.srcObject;
          const tracks = stream.getTracks();
          tracks.forEach(track => track.stop());
        }
      }, 'image/jpeg', 0.8);
    }
  };

  const handleWorkflowSelection = (type) => {
    setWorkflowType(type);
    if (type === 'casual') {
      // For casual workflow, proceed directly to prediction
      handleGenerateOutput();
    } else if (type === 'flw') {
      // For FLW workflow, proceed to prediction and then ask for feedback
      handleGenerateOutput();
    }
  };

  const handleFeedbackSubmit = () => {
    if (feedback.trim()) {
      setFeedbackSubmitted(true);
      // Here you could send feedback to backend
      console.log('Feedback submitted:', feedback);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-green-50">
      {/* Header */}
      <header className="text-center py-8 px-4 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-100/20 via-transparent to-green-100/20"></div>
        <div className="relative z-10">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-800 mb-3 animate-fade-in">
            <span className="text-primary-600 drop-shadow-sm">Pashu</span>{' '}
            <span className="text-accent-600 drop-shadow-sm">Saathi</span>
          </h1>
          <p className="text-gray-600 text-lg md:text-xl font-medium">AI-Powered Cattle Breed Identification</p>
          <div className="mt-4 flex justify-center space-x-2">
            <div className="w-2 h-2 bg-primary-400 rounded-full animate-pulse"></div>
            <div className="w-2 h-2 bg-accent-400 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
            <div className="w-2 h-2 bg-primary-400 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 pb-8">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 p-6 md:p-8 transition-all duration-300 hover:shadow-3xl">
          {/* Image Upload Section */}
          <div className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
              Capture or Upload Cattle Image
            </h2>
            
            {/* Upload Area */}
            <div
              className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-300 ${
                isDragOver
                  ? 'border-primary-400 bg-gradient-to-br from-primary-50 to-blue-50 scale-105 shadow-lg'
                  : 'border-gray-300 hover:border-primary-400 hover:bg-gradient-to-br hover:from-gray-50 hover:to-blue-50 hover:scale-102'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileInputChange}
                className="hidden"
              />
              
              {!imagePreview ? (
                <div className="space-y-4">
                  <div className="mx-auto w-20 h-20 bg-gradient-to-br from-primary-100 to-blue-100 rounded-full flex items-center justify-center shadow-lg animate-bounce">
                    <svg
                      className="w-10 h-10 text-primary-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="text-lg font-medium text-gray-700 mb-2">
                      Drag and drop your image here
                    </p>
                    <p className="text-gray-500 mb-4">or</p>
                    <button
                      onClick={handleUploadClick}
                      className="bg-gradient-to-r from-primary-600 to-blue-600 hover:from-primary-700 hover:to-blue-700 text-white font-medium py-3 px-8 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                    >
                      📁 Click to Upload
                    </button>
                    <p className="text-sm text-gray-400 mt-2">
                      Supports JPG, PNG, GIF up to 10MB
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      📸 Best results with clear images of Banni or Alambadi cattle
                    </p>
                    
                    {/* Camera Capture Button */}
                    <div className="mt-4">
                      <button
                        onClick={startCamera}
                        className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-medium py-3 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 mr-3"
                      >
                        📷 Capture with Camera
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="relative inline-block">
                    <img
                      src={imagePreview}
                      alt="Uploaded preview"
                      className="max-w-full max-h-64 rounded-lg shadow-md"
                    />
                    <button
                      onClick={handleReset}
                      className="absolute -top-2 -right-2 bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white rounded-full w-8 h-8 flex items-center justify-center transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-110"
                    >
                      ×
                    </button>
                  </div>
                  <p className="text-sm text-gray-600">
                    {uploadedImage?.name}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Camera Interface */}
          {showCamera && (
            <div className="text-center mb-8">
              <div className="bg-gray-900 rounded-xl p-4 mb-4">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full max-w-md mx-auto rounded-lg"
                />
                <canvas ref={canvasRef} className="hidden" />
              </div>
              <div className="space-x-4">
                <button
                  onClick={captureImage}
                  className="bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
                >
                  📸 Capture Photo
                </button>
                <button
                  onClick={() => setShowCamera(false)}
                  className="bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Workflow Selection */}
          {imagePreview && !showResults && !workflowType && (
            <div className="text-center mb-8">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">
                Select Workflow Type
              </h3>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => handleWorkflowSelection('casual')}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-4 px-8 rounded-2xl text-lg transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105"
                >
                  🐄 Casual
                  <div className="text-sm font-normal mt-1">Quick breed identification</div>
                </button>
                <button
                  onClick={() => handleWorkflowSelection('flw')}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-4 px-8 rounded-2xl text-lg transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105"
                >
                  🔬 FLW (Field Learning Workflow)
                  <div className="text-sm font-normal mt-1">Detailed analysis with feedback</div>
                </button>
              </div>
            </div>
          )}

          {/* Generate Output Button (for direct workflow) */}
          {imagePreview && !showResults && workflowType && (
            <div className="text-center mb-8">
              <button
                onClick={handleGenerateOutput}
                disabled={isLoading}
                className={`font-semibold py-4 px-8 rounded-xl text-lg transition-colors duration-200 shadow-lg hover:shadow-xl ${
                  isLoading
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-accent-600 hover:bg-accent-700 text-white'
                }`}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Analyzing...
                  </div>
                ) : (
                  `Analyze ${workflowType === 'flw' ? 'FLW' : 'Casual'}`
                )}
              </button>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="text-center mb-8">
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            </div>
          )}


          {/* Feedback Form for FLW Workflow */}
          {showFeedback && workflowType === 'flw' && (
            <div className="mt-8 bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl p-6 border-2 border-purple-200">
              <h3 className="text-xl font-semibold text-gray-800 mb-4 text-center">
                🔬 FLW Feedback Collection
              </h3>
              <p className="text-gray-600 text-center mb-6">
                Help us improve our model by providing feedback on the prediction accuracy.
              </p>
              
              {!feedbackSubmitted ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Was the prediction accurate?
                    </label>
                    <div className="flex space-x-4 justify-center">
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name="accuracy"
                          value="accurate"
                          className="mr-2"
                        />
                        ✅ Accurate
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name="accuracy"
                          value="inaccurate"
                          className="mr-2"
                        />
                        ❌ Inaccurate
                      </label>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Additional Comments (Optional)
                    </label>
                    <textarea
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder="Please provide any additional feedback about the prediction..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      rows={4}
                    />
                  </div>
                  
                  <div className="text-center">
                    <button
                      onClick={handleFeedbackSubmit}
                      className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors duration-200"
                    >
                      Submit Feedback
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg mb-4">
                    ✅ Thank you for your feedback! It helps us improve our model.
                  </div>
                  <button
                    onClick={handleReset}
                    className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors duration-200"
                  >
                    Start New Analysis
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Results Section */}
          {showResults && (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-2xl font-semibold text-gray-800 mb-2">
                  Analysis Results
                </h3>
                <p className="text-gray-600">
                  {workflowType === 'flw' ? 'FLW Analysis - AI-powered breed identification' : 'AI-powered breed identification'}
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Image Preview in Results */}
                <div className="space-y-4">
                  <h4 className="text-lg font-medium text-gray-700">Uploaded Image</h4>
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Analysis preview"
                      className="w-full rounded-lg shadow-md"
                    />
                  </div>
                </div>

                {/* Results Card */}
                <div className="space-y-4">
                  <h4 className="text-lg font-medium text-gray-700">Analysis</h4>
                  <div className={`rounded-2xl p-6 space-y-4 transition-all duration-300 ${
                    predictionResult?.breed === 'Not Cattle' 
                      ? 'bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-200 shadow-lg' 
                      : 'bg-gradient-to-br from-blue-50 to-green-50 border-2 border-blue-200 shadow-lg'
                  }`}>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="font-medium text-gray-700">Breed:</span>
                        <span className={`font-semibold ${
                          predictionResult?.breed === 'Not Cattle' 
                            ? 'text-orange-600' 
                            : 'text-primary-600'
                        }`}>
                          {predictionResult?.breed || 'Unknown'}
                        </span>
                      </div>
                      {predictionResult?.breed !== 'Not Cattle' && (
                        <div className="flex justify-between items-center">
                          <span className="font-medium text-gray-700">Confidence:</span>
                          <span className="font-semibold text-accent-600">
                            {predictionResult?.confidence ? `${predictionResult.confidence.toFixed(1)}%` : 'N/A'}
                          </span>
                        </div>
                      )}
                    </div>
                    
                    <div className="pt-4 border-t border-gray-200">
                      <h5 className="font-medium text-gray-700 mb-2">Description:</h5>
                      <p className={`text-sm leading-relaxed ${
                        predictionResult?.breed === 'Not Cattle' 
                          ? 'text-orange-700' 
                          : 'text-gray-600'
                      }`}>
                        {predictionResult?.description || 'No description available.'}
                      </p>
                    </div>
                    
                    {predictionResult?.breed === 'Not Cattle' && (
                      <div className="mt-4 p-4 bg-gradient-to-r from-orange-100 to-red-100 border border-orange-300 rounded-xl shadow-md">
                        <p className="text-orange-800 text-sm font-medium flex items-center">
                          <span className="mr-2">💡</span>
                          Tip: Please upload a clear image of Banni or Alambadi cattle for accurate breed identification.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                <button
                  onClick={handleReset}
                  className="bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white font-medium py-3 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  📁 Upload New Image
                </button>
                <button
                  onClick={() => setShowResults(false)}
                  className="bg-gradient-to-r from-primary-600 to-blue-600 hover:from-primary-700 hover:to-blue-700 text-white font-medium py-3 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  🔍 View Details
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-6 px-4 mt-8">
        <p className="text-gray-500 text-sm">
          <span className="font-medium">Prototype</span> - Backend Integration Coming Soon
        </p>
      </footer>
    </div>
  );
}

export default App;
