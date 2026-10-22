# ml/visualize_test.py
import torch
import cv2
import os
import numpy as np
import matplotlib.pyplot as plt
from inference import load_trained_unet
from core.extract_coords import get_disc_y_coordinates

def visualize_prediction(image_path, model, device, output_save_path="test_result.png"):
    # 1. Load and preprocess the raw MRI slice
    image_bgr = cv2.imread(image_path)
    if image_bgr is None:
        print(f"Error loading image: {image_path}")
        return
        
    image_gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY)
    original_height, img_width = image_gray.shape
    
    image_resized = cv2.resize(image_gray, (512, 512), interpolation=cv2.INTER_LINEAR)
    image_normalized = image_resized.astype(np.float32) / 255.0
    image_tensor = torch.from_numpy(np.expand_dims(np.expand_dims(image_normalized, axis=0), axis=0)).to(device)

    # 2. Run inference to generate the AI integer mask
    with torch.no_grad():
        logits = model(image_tensor)
        # generated_mask is a 512x512 matrix of integers (0 to 5)
        generated_mask = torch.argmax(logits, dim=1).squeeze(0).cpu().numpy()

    # 3. Math happens strictly on the generated mask
    # Targeting class 4 (The Intervertebral Discs)
    coord_map_512 = get_disc_y_coordinates(generated_mask, ivd_class_index=4) 
    
    # 4. Scale Y-coordinates back to original image height
    scale_y = original_height / 512.0
    spinal_coords = {level: round(y * scale_y, 2) for level, y in coord_map_512.items()}

    # 5. Draw red lines and text on the original MRI
    annotated_image = image_bgr.copy()
    for level, y_val in spinal_coords.items():
        y_int = int(round(y_val))
        cv2.line(annotated_image, (0, y_int), (img_width, y_int), (0, 0, 255), thickness=1)
        cv2.putText(
            annotated_image, 
            f"{level} (Y={y_int})", 
            (10, max(y_int - 5, 15)), 
            cv2.FONT_HERSHEY_SIMPLEX, 
            0.6, 
            (0, 255, 0), # Green text
            1, 
            cv2.LINE_AA
        )

    # 6. Plot the results side-by-side
    fig, axes = plt.subplots(1, 2, figsize=(14, 7))
    
    # Left: The AI Generated Mask (What the math sees)
    axes[0].imshow(generated_mask, cmap='nipy_spectral')
    axes[0].set_title("Generated Integer Mask (AI Output)")
    axes[0].axis("off")
    
    # Right: The Annotated Original MRI
    axes[1].imshow(cv2.cvtColor(annotated_image, cv2.COLOR_BGR2RGB))
    axes[1].set_title("Final Output (Y-Coordinates Mapped to Discs)")
    axes[1].axis("off")
    
    plt.tight_layout()
    
    # 7. SAVE the combined visualization figure to disk
    fig.savefig(output_save_path, bbox_inches='tight', dpi=150)
    print(f"Visual result successfully saved to: {output_save_path}")
    
    # 8. Display on screen
    plt.show()

if __name__ == "__main__":
    DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    WEIGHTS_PATH = "./weights/unet_spine_weights.pth"
    
    # Ensure this path points to a raw PNG, NOT a mask ('M.png')
    TEST_IMAGE_PATH = "../data/test_set/Middle_Slice/0004_IM000006.png" 
    
    if os.path.exists(WEIGHTS_PATH) and os.path.exists(TEST_IMAGE_PATH):
        print("Loading model and running visualization...")
        model = load_trained_unet(WEIGHTS_PATH, DEVICE)
        visualize_prediction(TEST_IMAGE_PATH, model, DEVICE, output_save_path="./outputs/final_test_result.png")
    else:
        print("Error: Please verify your weights file and test image path exist.")