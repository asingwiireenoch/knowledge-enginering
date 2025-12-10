"""
Quick script to check if the pneumonia model exists and can be loaded
"""

from pathlib import Path
import os

models_dir = Path('models')
model_path = models_dir / 'pneumonia_model.keras'

print("="*60)
print("PNEUMONIA MODEL CHECKER")
print("="*60)

if model_path.exists():
    print(f"✓ Model file exists: {model_path}")
    file_size = model_path.stat().st_size / (1024 * 1024)  # MB
    print(f"  File size: {file_size:.2f} MB")
    
    # Try to load it
    try:
        import tensorflow as tf
        from tensorflow.keras.models import load_model
        print("  Attempting to load model...")
        model = load_model(str(model_path), compile=False)
        print("  ✓ Model loaded successfully!")
        print(f"  Input shape: {model.input_shape}")
    except ImportError:
        print("  ⚠ TensorFlow not installed")
    except Exception as e:
        print(f"  ❌ Error loading model: {e}")
else:
    print(f"❌ Model file not found: {model_path}")
    print("\nTo create the model, run:")
    print("  python train_pneumonia_simple.py")

print("="*60)
















