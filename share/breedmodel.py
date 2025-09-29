import cv2
import numpy as np
import tensorflow as tf
from tensorflow.keras.models import load_model
import matplotlib.pyplot as plt
import os
# --- Load the trained model ---
model = load_model(r'./shaktiman.h5')

# --- Read and display the original image ---
img = cv2.imread('./images.jpg')                 # BGR format
img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)       # convert to RGB for plotting
plt.imshow(img)
plt.title("Original Image")
plt.axis("off")
plt.show()

# --- Resize to match model input and display ---
resize = tf.image.resize(img, (256, 256))
plt.imshow(resize.numpy().astype(np.uint8))
plt.title("Resized Image (256x256)")
plt.axis("off")
plt.show()

# --- Predict ---
x = np.expand_dims(resize / 255.0, axis=0)       # scale 0–1 and add batch dim
yhat = model.predict(x)

# --- Print result ---
if yhat[0][0] > 0.5:                             # for binary sigmoid output
    print("Predicted class is Banni")
else:
    print("Predicted class is ALambadi")

print("Raw prediction value:", yhat)
