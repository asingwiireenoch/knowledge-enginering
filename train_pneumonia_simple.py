"""
Simplified Pneumonia Detection Model Training
This creates a lightweight model that trains faster
"""

import os
import numpy as np
from pathlib import Path
import warnings
warnings.filterwarnings('ignore')

print("="*80)
print("PNEUMONIA CNN MODEL TRAINING (Simplified)")
print("="*80)

try:
    import tensorflow as tf
    from tensorflow import keras
    from tensorflow.keras import layers
    from tensorflow.keras.applications import EfficientNetB0
    from tensorflow.keras.preprocessing.image import ImageDataGenerator
    print("✓ TensorFlow imported successfully")
except ImportError as e:
    print(f"❌ Error importing TensorFlow: {e}")
    print("Please install: pip install tensorflow")
    exit(1)

# Configuration
BASE_DIR = Path(__file__).parent
CHEST_XRAY_DIR = BASE_DIR / 'chest_xray'
MODELS_DIR = BASE_DIR / 'models'
MODELS_DIR.mkdir(exist_ok=True)

TARGET_SIZE = (224, 224)  # Smaller for faster training
BATCH_SIZE = 16  # Smaller batch size
EPOCHS = 5  # Fewer epochs for quick training
LEARNING_RATE = 0.0001

# Find dataset
train_dir = None
test_dir = None

possible_paths = [
    (CHEST_XRAY_DIR / 'train', CHEST_XRAY_DIR / 'test'),
    (CHEST_XRAY_DIR / 'chest_xray' / 'train', CHEST_XRAY_DIR / 'chest_xray' / 'test'),
]

for train, test in possible_paths:
    if train.exists() and test.exists():
        train_dir = train
        test_dir = test
        break

if train_dir is None:
    print("❌ Error: Could not find chest X-ray dataset!")
    print("   Expected: chest_xray/train/NORMAL and chest_xray/train/PNEUMONIA")
    exit(1)

print(f"✓ Found training data: {train_dir}")
print(f"✓ Found test data: {test_dir}")

# Create data generators
print("\n" + "="*80)
print("Loading Images...")
print("="*80)

train_datagen = ImageDataGenerator(
    rescale=1./255,
    rotation_range=15,
    width_shift_range=0.1,
    height_shift_range=0.1,
    zoom_range=0.1,
    horizontal_flip=True
)

test_datagen = ImageDataGenerator(rescale=1./255)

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
test_generator = test_datagen.flow_from_directory(
    str(test_dir),
    target_size=TARGET_SIZE,
    batch_size=BATCH_SIZE,
    class_mode='binary',
    classes=['NORMAL', 'PNEUMONIA'],
    shuffle=False
)

print(f"✓ Training samples: {train_generator.samples}")
print(f"✓ Test samples: {test_generator.samples}")

# Build model
print("\n" + "="*80)
print("Building Model...")
print("="*80)

# Use EfficientNetB0 with transfer learning
base_model = EfficientNetB0(
    input_shape=(*TARGET_SIZE, 3),
    include_top=False,
    weights='imagenet'
)
base_model.trainable = False

model = keras.Sequential([
    base_model,
    layers.GlobalAveragePooling2D(),
    layers.Dropout(0.3),
    layers.Dense(64, activation='relu'),
    layers.Dropout(0.2),
    layers.Dense(1, activation='sigmoid')
])

model.compile(
    optimizer=keras.optimizers.Adam(learning_rate=LEARNING_RATE),
    loss='binary_crossentropy',
    metrics=['accuracy']
)

print(f"✓ Model created with {model.count_params():,} parameters")

# Train
print("\n" + "="*80)
print("Training Model (This will take 20-40 minutes)...")
print("="*80)

callbacks = [
    keras.callbacks.EarlyStopping(monitor='val_loss', patience=2, restore_best_weights=True),
    keras.callbacks.ModelCheckpoint(
        filepath=str(MODELS_DIR / 'pneumonia_model_checkpoint.keras'),
        monitor='val_accuracy',
        save_best_only=True,
        verbose=1
    )
]

try:
    history = model.fit(
        train_generator,
        epochs=EPOCHS,
        validation_data=test_generator,
        callbacks=callbacks,
        verbose=1
    )
    
    # Evaluate
    print("\n" + "="*80)
    print("Evaluating Model...")
    print("="*80)
    
    test_loss, test_accuracy = model.evaluate(test_generator, verbose=1)
    print(f"\n✓ Test Accuracy: {test_accuracy:.4f} ({test_accuracy*100:.2f}%)")
    
    # Save model
    model_path = MODELS_DIR / 'pneumonia_model.keras'
    print(f"\n" + "="*80)
    print("Saving Model...")
    print("="*80)
    
    model.save(str(model_path))
    print(f"✓ Model saved to: {model_path}")
    print("\n" + "="*80)
    print("TRAINING COMPLETE!")
    print("="*80)
    print("✓ Model is ready! Restart your Flask backend to use it.")
    
except KeyboardInterrupt:
    print("\n⚠ Training interrupted by user")
    print("Partial model may be saved as pneumonia_model_checkpoint.keras")
except Exception as e:
    print(f"\n❌ Training error: {e}")
    import traceback
    traceback.print_exc()
    exit(1)
















