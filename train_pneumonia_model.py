"""
Train a Pneumonia Detection CNN Model from Chest X-Ray Images
This script will create pneumonia_model.keras in the models/ directory
"""

import os
import numpy as np
from pathlib import Path
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers
try:
    from tensorflow.keras.applications import EfficientNetB0
    from tensorflow.keras.preprocessing.image import ImageDataGenerator
except ImportError:
    # For newer TensorFlow versions
    from keras.applications import EfficientNetB0
    from keras.utils import image_dataset_from_directory
    ImageDataGenerator = None  # Will use image_dataset_from_directory instead
from sklearn.model_selection import train_test_split
from PIL import Image
import warnings
warnings.filterwarnings('ignore')

print("="*80)
print("PNEUMONIA CNN MODEL TRAINING")
print("="*80)

# Configuration
BASE_DIR = Path(__file__).parent
CHEST_XRAY_DIR = BASE_DIR / 'chest_xray'
MODELS_DIR = BASE_DIR / 'models'
TARGET_SIZE = (380, 380)
BATCH_SIZE = 32
EPOCHS = 10  # Reduced for faster training
LEARNING_RATE = 0.001

# Check if chest X-ray data exists
train_dir = None
test_dir = None
val_dir = None

# Try different possible paths
possible_paths = [
    (CHEST_XRAY_DIR / 'train', CHEST_XRAY_DIR / 'test', CHEST_XRAY_DIR / 'val'),
    (CHEST_XRAY_DIR / 'chest_xray' / 'train', CHEST_XRAY_DIR / 'chest_xray' / 'test', CHEST_XRAY_DIR / 'chest_xray' / 'val'),
]

for train, test, val in possible_paths:
    if train.exists() and test.exists():
        train_dir = train
        test_dir = test
        val_dir = val if val.exists() else None
        break

if train_dir is None:
    print("❌ Error: Could not find chest X-ray dataset!")
    print("   Expected structure: chest_xray/train/NORMAL, chest_xray/train/PNEUMONIA")
    exit(1)

print(f"✓ Found training data: {train_dir}")
print(f"✓ Found test data: {test_dir}")
if val_dir:
    print(f"✓ Found validation data: {val_dir}")

# Count images
def count_images(folder):
    normal = len(list((folder / 'NORMAL').glob('*.jpeg'))) + len(list((folder / 'NORMAL').glob('*.jpg'))) + len(list((folder / 'NORMAL').glob('*.png')))
    pneumonia = len(list((folder / 'PNEUMONIA').glob('*.jpeg'))) + len(list((folder / 'PNEUMONIA').glob('*.jpg'))) + len(list((folder / 'PNEUMONIA').glob('*.png')))
    return normal, pneumonia

train_normal, train_pneumonia = count_images(train_dir)
test_normal, test_pneumonia = count_images(test_dir)

print(f"\nDataset Statistics:")
print(f"  Training - Normal: {train_normal}, Pneumonia: {train_pneumonia}")
print(f"  Test     - Normal: {test_normal}, Pneumonia: {test_pneumonia}")

# Create data generators
print("\n" + "="*80)
print("Creating Data Generators...")
print("="*80)

if ImageDataGenerator is not None:
    # Use ImageDataGenerator (older API)
    train_datagen = ImageDataGenerator(
        rescale=1./255,
        rotation_range=20,
        width_shift_range=0.2,
        height_shift_range=0.2,
        shear_range=0.2,
        zoom_range=0.2,
        horizontal_flip=True,
        fill_mode='nearest'
    )
    
    val_test_datagen = ImageDataGenerator(rescale=1./255)
    
    print("Loading training images...")
    train_generator = train_datagen.flow_from_directory(
        str(train_dir),
        target_size=TARGET_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='binary',
        classes=['NORMAL', 'PNEUMONIA'],
        shuffle=True
    )
    
    print("Loading test images...")
    test_generator = val_test_datagen.flow_from_directory(
        str(test_dir),
        target_size=TARGET_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='binary',
        classes=['NORMAL', 'PNEUMONIA'],
        shuffle=False
    )
    
    train_samples = train_generator.samples
    test_samples = test_generator.samples
    class_indices = train_generator.class_indices
else:
    # Use image_dataset_from_directory (newer API)
    print("Loading training images...")
    train_ds = image_dataset_from_directory(
        str(train_dir),
        labels='inferred',
        label_mode='binary',
        class_names=['NORMAL', 'PNEUMONIA'],
        image_size=TARGET_SIZE,
        batch_size=BATCH_SIZE,
        shuffle=True,
        seed=42
    )
    
    print("Loading test images...")
    test_ds = image_dataset_from_directory(
        str(test_dir),
        labels='inferred',
        label_mode='binary',
        class_names=['NORMAL', 'PNEUMONIA'],
        image_size=TARGET_SIZE,
        batch_size=BATCH_SIZE,
        shuffle=False
    )
    
    # Normalize pixel values
    normalization_layer = layers.Rescaling(1./255)
    train_ds = train_ds.map(lambda x, y: (normalization_layer(x), y))
    test_ds = test_ds.map(lambda x, y: (normalization_layer(x), y))
    
    # Count samples
    train_samples = sum(1 for _ in train_ds) * BATCH_SIZE
    test_samples = sum(1 for _ in test_ds) * BATCH_SIZE
    class_indices = {'NORMAL': 0, 'PNEUMONIA': 1}
    
    train_generator = train_ds
    test_generator = test_ds

print(f"✓ Training samples: {train_samples}")
print(f"✓ Test samples: {test_samples}")
print(f"✓ Classes: {class_indices}")

# Build model using EfficientNetB0 as base
print("\n" + "="*80)
print("Building CNN Model...")
print("="*80)

try:
    # Try newer Keras API
    from keras.applications import EfficientNetB0 as KerasEfficientNetB0
    base_model = KerasEfficientNetB0(
        input_shape=(*TARGET_SIZE, 3),
        include_top=False,
        weights='imagenet'
    )
except:
    # Fallback to tensorflow.keras
    base_model = EfficientNetB0(
        input_shape=(*TARGET_SIZE, 3),
        include_top=False,
        weights='imagenet'
    )

# Freeze base model initially
base_model.trainable = False

# Add custom classification head
model = keras.Sequential([
    base_model,
    layers.GlobalAveragePooling2D(),
    layers.Dropout(0.5),
    layers.Dense(128, activation='relu'),
    layers.Dropout(0.3),
    layers.Dense(1, activation='sigmoid')  # Binary classification: Normal (0) or Pneumonia (1)
])

# Compile model
model.compile(
    optimizer=keras.optimizers.Adam(learning_rate=LEARNING_RATE),
    loss='binary_crossentropy',
    metrics=['accuracy', 'precision', 'recall']
)

print("✓ Model architecture created")
print(f"  Total parameters: {model.count_params():,}")

# Callbacks
callbacks = [
    keras.callbacks.EarlyStopping(
        monitor='val_loss',
        patience=3,
        restore_best_weights=True
    ),
    keras.callbacks.ReduceLROnPlateau(
        monitor='val_loss',
        factor=0.5,
        patience=2,
        min_lr=1e-7
    ),
    keras.callbacks.ModelCheckpoint(
        filepath=str(MODELS_DIR / 'pneumonia_model_checkpoint.keras'),
        monitor='val_accuracy',
        save_best_only=True,
        verbose=1
    )
]

# Train model
print("\n" + "="*80)
print("Training Model...")
print("="*80)
print("This may take a while. Please be patient...")
print(f"Training for {EPOCHS} epochs with batch size {BATCH_SIZE}")

history = model.fit(
    train_generator,
    epochs=EPOCHS,
    validation_data=test_generator,
    callbacks=callbacks,
    verbose=1
)

# Evaluate on test set
print("\n" + "="*80)
print("Evaluating Model on Test Set...")
print("="*80)

test_loss, test_accuracy, test_precision, test_recall = model.evaluate(
    test_generator,
    verbose=1
)

print(f"\nTest Results:")
print(f"  Accuracy:  {test_accuracy:.4f} ({test_accuracy*100:.2f}%)")
print(f"  Precision: {test_precision:.4f}")
print(f"  Recall:    {test_recall:.4f}")

# Save final model
model_path = MODELS_DIR / 'pneumonia_model.keras'
print(f"\n" + "="*80)
print("Saving Model...")
print("="*80)

model.save(str(model_path))
print(f"✓ Model saved to: {model_path}")

# Save model summary
summary_path = MODELS_DIR / 'pneumonia_model_summary.txt'
with open(summary_path, 'w') as f:
    model.summary(print_fn=lambda x: f.write(x + '\n'))
    f.write(f"\n\nTraining History:\n")
    f.write(f"Final Test Accuracy: {test_accuracy:.4f}\n")
    f.write(f"Final Test Precision: {test_precision:.4f}\n")
    f.write(f"Final Test Recall: {test_recall:.4f}\n")

print(f"✓ Model summary saved to: {summary_path}")

print("\n" + "="*80)
print("TRAINING COMPLETE!")
print("="*80)
print(f"✓ Model is ready to use: {model_path}")
print("\nYou can now use the X-ray analysis feature in the web application.")
print("Restart the Flask backend to load the new model.")

