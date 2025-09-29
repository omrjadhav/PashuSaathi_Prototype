# Pashu Saathi - Cattle Breed Identification App

A full-stack prototype application for cattle breed identification using AI, built with React frontend and Flask backend. Specifically designed to identify Banni and Alambadi cattle breeds.

## Features

- 🖼️ **Image Upload**: Click-to-upload and drag-and-drop functionality
- 📷 **Live Camera Capture**: Real-time camera capture with mobile-optimized interface
- 📱 **Responsive Design**: Mobile-first approach with Tailwind CSS
- 🎨 **Modern UI**: Clean, professional design with rounded corners and soft shadows
- 🔍 **Image Preview**: Real-time preview of uploaded and captured images
- 🤖 **AI Prediction**: Real-time breed identification for Banni and Alambadi cattle using TensorFlow/Keras model
- 🚫 **Non-Cattle Detection**: Automatically detects and rejects non-cattle images with appropriate feedback
- 📊 **Results Display**: Live prediction results with confidence scores
- 🔬 **Dual Workflow**: Casual and FLW (Field Learning Workflow) modes
- 💬 **Feedback Collection**: Built-in feedback system for FLW workflow to improve model accuracy
- ⚡ **Loading States**: Smooth loading animations during prediction
- 🚨 **Error Handling**: Graceful error handling for failed predictions
- ♿ **Accessible**: Keyboard navigation and screen reader friendly

## Tech Stack

### Frontend
- **React 18** - Frontend framework
- **Tailwind CSS** - Utility-first CSS framework
- **JavaScript (ES6+)** - Programming language

### Backend
- **Flask** - Python web framework
- **TensorFlow/Keras** - Machine learning model
- **PIL (Pillow)** - Image processing
- **NumPy** - Numerical computations
- **Flask-CORS** - Cross-origin resource sharing

## Getting Started

### Prerequisites

- **Node.js** (version 14 or higher)
- **Python** (version 3.8 or higher)
- **npm** or **yarn** package manager
- **pip** (Python package manager)

### Installation

#### 1. Frontend Setup

1. Install frontend dependencies:
   ```bash
   npm install
   ```

2. Start the React development server:
   ```bash
   npm start
   ```

3. The frontend will be available at [http://localhost:3000](http://localhost:3000)

#### 2. Backend Setup

1. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

2. Place your trained model file `shaktiman.h5` in the `share/` directory
   - If you don't have the model file, the app will create a dummy model for demonstration

3. Start the Flask backend server:
   ```bash
   python server.py
   ```

4. The backend API will be available at [http://127.0.0.1:5000](http://127.0.0.1:5000)

### Running Both Services

1. **Terminal 1** - Start the backend:
   ```bash
   python server.py
   ```

2. **Terminal 2** - Start the frontend:
   ```bash
   npm start
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
├── src/
│   ├── App.jsx          # Main React component with API integration
│   ├── index.js         # React DOM entry point
│   └── index.css        # Global styles with Tailwind imports
├── public/
│   └── index.html       # HTML template
├── share/
│   ├── shaktiman.h5     # Trained model file (place your model here)
│   └── README.md        # Model requirements
├── server.py            # Flask backend server
├── requirements.txt     # Python dependencies
├── package.json         # Node.js dependencies
├── tailwind.config.js   # Tailwind CSS configuration
└── postcss.config.js    # PostCSS configuration
```

## API Endpoints

### POST /predict
Upload an image for breed identification.

**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body: image file

**Response:**
```json
{
  "breed": "Banni",
  "confidence": 95.67,
  "description": "Banni is a breed of cattle native to the Kutch region of Gujarat, India..."
}
```

### GET /health
Check API health status.

**Response:**
```json
{
  "status": "healthy",
  "model_loaded": true
}
```

## Model Requirements

The application expects a Keras/TensorFlow model with:
- **Input shape**: (256, 256, 3) - RGB images
- **Output**: Binary classification (Banni vs Alambadi)
- **Format**: H5 file saved as `share/shaktiman.h5`

If the model file is not found, a dummy model will be created for demonstration.

## Features Overview

### Image Input Methods
- **Click Upload**: Click the "Click to Upload" button to select files
- **Drag & Drop**: Drag images directly onto the upload area
- **Camera Capture**: Use device camera to capture images in real-time
- **File Validation**: Only accepts image files (JPG, PNG, GIF)
- **Preview**: Shows uploaded/captured image with option to remove

### Workflow Modes
- **Casual Mode**: Quick breed identification for general use
- **FLW Mode**: Field Learning Workflow with detailed analysis and feedback collection
- **Workflow Selection**: Choose between modes after image capture/upload
- **Feedback Collection**: FLW mode includes accuracy feedback and comments

### AI Prediction
- **Real-time Analysis**: Sends image to backend for processing
- **Loading States**: Shows spinner during prediction
- **Error Handling**: Displays error messages if prediction fails
- **Live Results**: Updates UI with actual prediction results

### Results Display
- **Breed Information**: Shows predicted breed (Banni/Alambadi) or "Not Cattle" for invalid images
- **Confidence Score**: Displays confidence percentage with visual indicators
- **Description**: Detailed information about the identified breed or guidance for non-cattle images
- **Smart Detection**: Automatically detects and flags non-cattle images with helpful tips
- **Responsive Layout**: Two-column layout on desktop, stacked on mobile

### Design Features
- **Color Scheme**: Blue and green accent colors
- **Typography**: Clean, readable fonts
- **Shadows**: Soft shadows for depth
- **Animations**: Smooth transitions and hover effects
- **Mobile-First**: Optimized for all screen sizes

## Troubleshooting

### Common Issues

1. **"Prediction failed" error**:
   - Ensure the backend server is running on port 5000
   - Check that the model file exists in `share/shaktiman.h5`
   - Verify Python dependencies are installed

2. **CORS errors**:
   - The Flask app includes CORS headers, but ensure both servers are running
   - Check browser console for specific error messages

3. **Model loading issues**:
   - If `shaktiman.h5` is not found, a dummy model will be created
   - Check the backend console for model loading messages

### Development Tips

- Use browser developer tools to monitor network requests
- Check backend console for detailed error messages
- Ensure both frontend and backend are running simultaneously

## Future Enhancements

- Support for more animal breeds
- Batch image processing
- User authentication and history
- Model performance metrics
- Export functionality
- Docker containerization

## License

This is a prototype project for demonstration purposes.
