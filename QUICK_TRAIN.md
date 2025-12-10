# Quick Guide: Train Pneumonia CNN Model

## Option 1: Quick Training (Recommended)

Run the training script to create the pneumonia detection model:

```bash
python train_pneumonia_model.py
```

**Requirements:**
- TensorFlow installed (`pip install tensorflow`)
- Chest X-ray images in `chest_xray/train/` and `chest_xray/test/` folders
- About 30-60 minutes depending on your system

**What it does:**
- Uses EfficientNetB0 (pre-trained on ImageNet) as base
- Trains for 10 epochs with data augmentation
- Saves model to `models/pneumonia_model.keras`
- Achieves typically 85-95% accuracy

## Option 2: Use Pre-trained Model

If you have a pre-trained model, simply place it in the `models/` directory as `pneumonia_model.keras`

## Option 3: Skip X-ray Analysis

The system works perfectly fine without the CNN model - it will use symptom-based diagnosis only. The X-ray upload feature will show a helpful message if the model isn't available.

## Training Details

- **Input Size**: 380x380 pixels
- **Architecture**: EfficientNetB0 + custom classification head
- **Output**: Binary classification (Normal vs Pneumonia)
- **Training Time**: ~30-60 minutes on CPU, ~5-10 minutes on GPU

## Troubleshooting

### Out of Memory Error
- Reduce `BATCH_SIZE` in the script (try 16 or 8)
- Reduce `TARGET_SIZE` (try 224, 224)

### Training Too Slow
- Reduce `EPOCHS` (try 5)
- Use GPU if available
- Reduce image size

### Model Not Loading
- Ensure TensorFlow is installed: `pip install tensorflow`
- Check file path: `models/pneumonia_model.keras`
- Verify file permissions
















