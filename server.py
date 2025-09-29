from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
import numpy as np
from PIL import Image
import io
import os
import warnings

# Suppress TensorFlow warnings
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'
warnings.filterwarnings('ignore', category=FutureWarning)
warnings.filterwarnings('ignore', category=UserWarning)

app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend

# Global variable to store the loaded model
model = None

def load_model():
    """Load the pre-trained model from the specified path"""
    global model
    try:
        model_path = "share/shaktiman.h5"
        if os.path.exists(model_path):
            # Try different loading strategies for compatibility
            try:
                # First try: Load with custom objects to handle compatibility issues
                model = tf.keras.models.load_model(
                    model_path,
                    custom_objects={
                        'reduction': 'mean',  # Fix for reduction parameter issue
                    },
                    compile=False  # Don't compile to avoid optimizer issues
                )
                print("Model loaded with custom objects")
            except Exception as e1:
                print(f"Failed to load with custom objects: {e1}")
                try:
                    # Second try: Load without custom objects
                    model = tf.keras.models.load_model(model_path, compile=False)
                    print("Model loaded without custom objects")
                except Exception as e2:
                    print(f"Failed to load without custom objects: {e2}")
                    # Third try: Load with safe_mode
                    model = tf.keras.models.load_model(model_path, safe_mode=False, compile=False)
                    print("Model loaded with safe_mode=False")
            
            # Recompile with compatible settings
            try:
                model.compile(
                    optimizer=tf.keras.optimizers.Adam(learning_rate=0.001),
                    loss='categorical_crossentropy',
                    metrics=['accuracy']
                )
                print("Model compiled successfully")
            except Exception as e:
                print(f"Warning: Could not compile model: {e}")
                print("Model will work for inference without compilation")
            
            print(f"Model loaded successfully from {model_path}")
        else:
            print(f"Model file not found at {model_path}")
            print("Creating a dummy model for demonstration...")
            # Create a dummy model for demonstration if the actual model is not found
            model = create_dummy_model()
    except Exception as e:
        print(f"Error loading model: {e}")
        print("Creating a dummy model for demonstration...")
        model = create_dummy_model()

def create_dummy_model():
    """Create a dummy model for demonstration purposes"""
    # Create a simple CNN model that matches the existing model architecture
    # Input shape should be (256, 256, 3) to match the existing model
    model = tf.keras.Sequential([
        tf.keras.layers.Input(shape=(256, 256, 3)),
        tf.keras.layers.Conv2D(32, 3, activation='relu'),
        tf.keras.layers.MaxPooling2D(),
        tf.keras.layers.Conv2D(64, 3, activation='relu'),
        tf.keras.layers.MaxPooling2D(),
        tf.keras.layers.Conv2D(64, 3, activation='relu'),
        tf.keras.layers.Flatten(),
        tf.keras.layers.Dense(64, activation='relu'),
        tf.keras.layers.Dense(1, activation='sigmoid')  # Binary classification: Banni vs Alambadi
    ])
    
    # Compile with compatible settings to avoid warnings
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=0.001),
        loss='binary_crossentropy',
        metrics=['accuracy']
    )
    
    return model

def analyze_image_content(image_array):
    """Basic image content analysis to detect cattle-like features"""
    try:
        # Convert back to 0-255 range for analysis
        img = (image_array[0] * 255).astype(np.uint8)
        
        # Check for very bright or very dark images (likely not cattle)
        mean_brightness = np.mean(img)
        if mean_brightness < 30 or mean_brightness > 220:
            return False, "Image too dark or too bright for cattle detection"
        
        # Check for images that are mostly one color (likely not cattle)
        img_flat = img.reshape(-1, 3)
        color_variance = np.var(img_flat, axis=0)
        if np.mean(color_variance) < 100:
            return False, "Image lacks sufficient color variation for cattle detection"
        
        # Check aspect ratio - cattle images should be roughly square or landscape
        height, width = img.shape[:2]
        aspect_ratio = width / height
        if aspect_ratio < 0.3 or aspect_ratio > 3.0:
            return False, "Image aspect ratio not suitable for cattle detection"
        
        return True, "Image appears suitable for cattle analysis"
    except Exception as e:
        print(f"Error in image content analysis: {e}")
        return True, "Could not analyze image content"  # Default to allowing

def preprocess_image(image_file):
    """Preprocess the uploaded image for model prediction"""
    try:
        # Open image using PIL
        image = Image.open(io.BytesIO(image_file.read()))
        
        # Convert to RGB if necessary
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        # Basic image validation - check if image is too small or too large
        width, height = image.size
        if width < 50 or height < 50:
            raise ValueError("Image too small for reliable classification")
        if width > 5000 or height > 5000:
            raise ValueError("Image too large for processing")
        
        # Resize to 256x256 (matching the existing model)
        image = image.resize((256, 256))
        
        # Convert to numpy array and normalize to 0-1
        image_array = np.array(image) / 255.0
        
        # Add batch dimension
        image_array = np.expand_dims(image_array, axis=0)
        
        return image_array
    except Exception as e:
        print(f"Error preprocessing image: {e}")
        raise e

def get_breed_description(breed):
    """Generate description based on predicted breed"""
    descriptions = {
        "Banni": "Banni is a breed of cattle native to the Kutch region of Gujarat, India. Known for their adaptability to harsh desert conditions, they are excellent for milk production and are highly valued for their resilience and hardiness.",
        "Alambadi": "Alambadi is a breed of cattle found in the Alambadi region of Tamil Nadu, India. These cattle are known for their good milk yield and are well-suited for tropical climates. They are medium-sized with good temperament and are popular among local farmers.",
        "Not Cattle": "This image does not appear to contain cattle. Please upload an image of Banni or Alambadi cattle for accurate breed identification. The model is specifically trained to identify these two cattle breeds."
    }
    return descriptions.get(breed, "This is a domesticated bovine animal commonly found in agricultural settings.")

@app.route('/predict', methods=['POST'])
def predict():
    """Handle image prediction requests"""
    try:
        # Check if image file is present
        if 'image' not in request.files:
            return jsonify({'error': 'No image file provided'}), 400
        
        file = request.files['image']
        if file.filename == '':
            return jsonify({'error': 'No image file selected'}), 400
        
        # Preprocess the image
        processed_image = preprocess_image(file)
        
        # Analyze image content first
        is_suitable, analysis_message = analyze_image_content(processed_image)
        if not is_suitable:
            result = {
                'breed': 'Not Cattle',
                'confidence': 0.0,
                'description': f"This image is not suitable for cattle breed identification. {analysis_message}"
            }
            return jsonify(result)
        
        # Make prediction
        predictions = model.predict(processed_image)
        
        # Get the predicted class and confidence based on the existing model logic
        # The model uses binary classification: if prediction > 0.5, it's Banni, else Alambadi
        prediction_value = float(predictions[0][0])
        
        # Add confidence threshold to detect non-cattle images
        # If confidence is too low in both directions, it's likely not a cattle image
        banni_confidence = prediction_value * 100
        alambadi_confidence = (1 - prediction_value) * 100
        max_confidence = max(banni_confidence, alambadi_confidence)
        
        # Set a much higher threshold - if confidence is below 90%, consider it as "Not Cattle"
        # This ensures only very confident predictions are accepted as cattle
        confidence_threshold = 90.0
        
        # Additional check: if the prediction is too close to 0.5 (50%), it's likely not a cattle image
        prediction_uncertainty = abs(prediction_value - 0.5)
        
        # Debug logging
        print(f"Prediction value: {prediction_value:.4f}")
        print(f"Banni confidence: {banni_confidence:.2f}%")
        print(f"Alambadi confidence: {alambadi_confidence:.2f}%")
        print(f"Max confidence: {max_confidence:.2f}%")
        print(f"Prediction uncertainty: {prediction_uncertainty:.4f}")
        
        if max_confidence < confidence_threshold or prediction_uncertainty < 0.35:
            predicted_class = "Not Cattle"
            confidence = max_confidence
            print(f"Classified as Not Cattle - Max confidence: {max_confidence:.2f}%, Uncertainty: {prediction_uncertainty:.4f}")
        elif prediction_value > 0.5:
            predicted_class = "Banni"
            confidence = banni_confidence
            print(f"Classified as Banni - Confidence: {banni_confidence:.2f}%")
        else:
            predicted_class = "Alambadi"
            confidence = alambadi_confidence
            print(f"Classified as Alambadi - Confidence: {alambadi_confidence:.2f}%")
        
        # Generate description
        description = get_breed_description(predicted_class)
        
        # Return the result
        result = {
            'breed': predicted_class,
            'confidence': round(confidence, 2),
            'description': description
        }
        
        return jsonify(result)
        
    except Exception as e:
        print(f"Error during prediction: {e}")
        return jsonify({'error': 'Prediction failed'}), 500

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'model_loaded': model is not None})

@app.route('/', methods=['GET'])
def home():
    """Home endpoint with API information"""
    return jsonify({
        'message': 'Pashu Saathi API',
        'version': '1.0.0',
        'endpoints': {
            'predict': 'POST /predict - Upload image for breed identification',
            'health': 'GET /health - Check API health status'
        }
    })

if __name__ == '__main__':
    print("Loading Pashu Saathi model...")
    load_model()
    print("Starting Flask server...")
    app.run(debug=True, host='127.0.0.1', port=5000)
