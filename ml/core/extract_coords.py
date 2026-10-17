# ml/extract_coords.py
import torch
import numpy as np
import cv2
from scipy.ndimage import label, center_of_mass

def get_disc_y_coordinates(mask_tensor, ivd_class_index=2):
    """
    Extracts the vertical Y-centers of all intervertebral discs from a U-Net output mask.
    
    Args:
        mask_tensor (torch.Tensor or np.ndarray): Predicted multi-class mask from U-Net (H, W).
        ivd_class_index (int): The class integer corresponding to IVDs in AISSLab dataset.
        
    Returns:
        dict: A mapping of spinal levels (L1-L2 to L5-S1) to their pixel Y-centers.
    """
    if isinstance(mask_tensor, torch.Tensor):
        mask_np = mask_tensor.cpu().numpy()
    else:
        mask_np = mask_tensor

    # 1. Binary mask isolating strictly the IVD class
    ivd_mask = (mask_np == ivd_class_index).astype(np.uint8)
    
    # 2. Label distinct connected components (each individual disc)
    labeled_mask, num_features = label(ivd_mask)
    
    if num_features < 5:
        print(f"Warning: Only detected {num_features} disc regions instead of 5.")

    # 3. Calculate center of mass (Y, X) for each labeled disc region
    disc_centers = []
    for i in range(1, num_features + 1):
        cy, cx = center_of_mass(ivd_mask, labeled_mask, i)
        disc_centers.append(cy)
        
    # 4. Sort Y-coordinates from top to bottom (ascending Y-axis)
    disc_centers.sort()
    
    # 5. Map top-to-bottom to standard lumbar levels
    level_names = ["L1-L2", "L2-L3", "L3-L4", "L4-L5", "L5-S1"]
    coord_map = {}
    
    # Grabs the bottom 5, correctly anchored to the sacrum
    for idx, y_val in enumerate(disc_centers[-5:]):
        coord_map[level_names[idx]] = round(float(y_val), 2)
        
    return coord_map

# --- Quick Verification ---
if __name__ == "__main__":
    # Create a dummy mask simulating 5 disc regions at different Y levels
    dummy_mask = np.zeros((512, 512), dtype=np.uint8)
    y_positions = [120, 180, 240, 320, 400]
    
    for y in y_positions:
        cv2.circle(dummy_mask, (256, y), radius=15, color=2, thickness=-1)
        
    extracted_map = get_disc_y_coordinates(dummy_mask, ivd_class_index=2)
    print("Extracted Y-Coordinate Map:", extracted_map)