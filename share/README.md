# Model Directory

This directory should contain the trained model file `shaktiman.h5`.

## Model Requirements

- **File name**: `shaktiman.h5`
- **Format**: Keras/TensorFlow H5 model
- **Input shape**: (224, 224, 3) - RGB images
- **Output**: 2 classes (Cattle, Buffalo)

## If you don't have the model file

The application will automatically create a dummy model for demonstration purposes if `shaktiman.h5` is not found in this directory.

## Model Training

If you need to train a new model, ensure it:
1. Accepts RGB images of size 224x224
2. Outputs 2 classes for Cattle and Buffalo classification
3. Uses softmax activation for the final layer
4. Is saved in H5 format using `model.save('share/shaktiman.h5')`
