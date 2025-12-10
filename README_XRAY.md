# X-Ray Analysis Setup Guide

## Quick Start: Train the Model

The X-ray analysis feature requires a trained CNN model. To create it:

### Step 1: Install TensorFlow (if not already installed)

```bash
pip install tensorflow
```

### Step 2: Run Training Script

```bash
python train_pneumonia_model.py
```

**Training Time:**
- CPU: ~30-60 minutes
- GPU: ~5-10 minutes

**What happens:**
- Script finds your chest X-ray images in `chest_xray/` folder
- Trains EfficientNetB0 model on your data
- Saves model to `models/pneumonia_model.keras`
- Shows training progress and final accuracy

### Step 3: Restart Backend

After training completes, restart your Flask backend:

```bash
cd backend
python app.py
```

The model will be automatically loaded!

## Alternative: Use Without Training

The system works perfectly fine **without** the X-ray model:
- ✅ Symptom-based diagnosis works fully
- ✅ All other features work normally
- ⚠️ X-ray upload will show a helpful message

## Model Details

- **Architecture**: EfficientNetB0 (transfer learning)
- **Input Size**: 380x380 pixels
- **Output**: Binary classification (Normal vs Pneumonia)
- **Expected Accuracy**: 85-95% on test set

## Troubleshooting

### "Model not found" Error
- Run `python train_pneumonia_model.py` to create the model
- Ensure `models/pneumonia_model.keras` exists after training

### Training Fails
- Check that `chest_xray/train/NORMAL` and `chest_xray/train/PNEUMONIA` folders exist
- Ensure you have enough disk space
- Try reducing `BATCH_SIZE` or `EPOCHS` in the script

### Out of Memory
- Reduce `BATCH_SIZE` from 32 to 16 or 8
- Reduce `TARGET_SIZE` from (380, 380) to (224, 224)

### Model Loads But Predictions Fail
- Check TensorFlow version: `pip install tensorflow==2.15.0`
- Verify image format (should be JPEG/PNG)
- Check backend logs for detailed error messages

## File Structure Expected

```
chest_xray/
├── train/
│   ├── NORMAL/
│   │   └── *.jpeg, *.jpg, *.png
│   └── PNEUMONIA/
│       └── *.jpeg, *.jpg, *.png
└── test/
    ├── NORMAL/
    └── PNEUMONIA/
```

Your current structure looks correct! ✅
















