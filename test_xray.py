"""
Quick test script to verify X-ray image processing
"""

from pathlib import Path
from PIL import Image
import numpy as np

# Test with a sample image
test_image = Path('chest_xray/chest_xray/test/NORMAL/IM-0001-0001.jpeg')

if test_image.exists():
    print(f"Testing with: {test_image}")
    try:
        img = Image.open(test_image)
        print(f"✓ Image opened successfully")
        print(f"  Size: {img.size}")
        print(f"  Mode: {img.mode}")
        print(f"  Format: {img.format}")
        
        # Test resize
        img_resized = img.resize((224, 224))
        print(f"✓ Resize successful: {img_resized.size}")
        
        # Test array conversion
        arr = np.array(img_resized)
        print(f"✓ Array conversion successful: {arr.shape}, dtype: {arr.dtype}")
        
        print("\n✓ All image processing tests passed!")
        print("The image should work with the model.")
        
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
else:
    print(f"❌ Test image not found: {test_image}")
    print("Please ensure chest X-ray images are available")
















