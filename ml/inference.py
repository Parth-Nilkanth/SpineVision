# ml/inference.py
import torch
import cv2
import numpy as np
import segmentation_models_pytorch as smp
from core.extract_coords import get_disc_y_coordinates

def load_trained_unet(weights_path, device):
    """Initializes the U-Net architecture and loads your trained custom weights."""
    model = smp.Unet(
        encoder_name="resnet34",
        encoder_weights=None, # Bypassing imagenet, using your custom weights
        in_channels=1,
        classes=6,
    )
    model.load_state_dict(torch.load(weights_path, map_location=device))
    model.to(device)
    model.eval() # Strictly set to evaluation mode (disables gradients/dropout)
    return model

def process_mri_and_extract_coords(image_path, model, device, image_size=(512, 512)):
    """Runs a raw MRI slice through the trained model and outputs the L1-S1 coordinate map."""
    # 1. Load and preprocess the raw MRI slice
    image = cv2.imread(image_path, cv2.IMREAD_GRAYSCALE)
    if image is None:
        raise ValueError(f"Could not load image at {image_path}")
        
    original_height, _ = image.shape
    
    # Mirror the dataset.py preprocessing
    image_resized = cv2.resize(image, image_size, interpolation=cv2.INTER_LINEAR)
    image_normalized = image_resized.astype(np.float32) / 255.0
    
    # Expand dims to match (Batch, Channels, Height, Width) -> (1, 1, 512, 512)
    image_tensor = torch.from_numpy(np.expand_dims(np.expand_dims(image_normalized, axis=0), axis=0)).to(device)

    # 2. Run AI Inference
    with torch.no_grad():
        logits = model(image_tensor)
        # Convert logits (1, 6, H, W) to a flat integer class mask (H, W)
        predicted_mask = torch.argmax(logits, dim=1).squeeze(0).cpu().numpy()

    # 3. Extract Y-coordinates (IVDs are mapped to class index 4)
    coord_map_512 = get_disc_y_coordinates(predicted_mask, ivd_class_index=4)
    
    # 4. Scale the 512x512 coordinates back to the original MRI dimensions
    scale_y = original_height / image_size[1]
    final_coord_map = {level: round(y * scale_y, 2) for level, y in coord_map_512.items()}
    
    return final_coord_map

# --- Local Execution & Testing ---
if __name__ == "__main__":
    # You can run this on your RTX 3050 locally once the Colab weights are downloaded
    DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    WEIGHTS_PATH = "./unet_spine_weights.pth"
    
    # Test on a single mid-sagittal image
    TEST_IMAGE = "../data/raw/LSS_MRI_AISSLab/Segmentation/Middle_Slice/0232_IM000006.png"
    
    try:
        print("Loading trained AI model...")
        unet_model = load_trained_unet(WEIGHTS_PATH, DEVICE)
        
        print(f"Processing MRI scan: {TEST_IMAGE}")
        spinal_levels = process_mri_and_extract_coords(TEST_IMAGE, unet_model, DEVICE)
        
        print("\n--- Final Extracted Spinal Map ---")
        for level, y_coord in spinal_levels.items():
            print(f"{level}: Y = {y_coord} pixels")
            
    except Exception as e:
        print(f"Inference failed: {e}")