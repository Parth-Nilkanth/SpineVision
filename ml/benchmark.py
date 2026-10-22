# ml/benchmark.py
import os
import cv2
import torch
import numpy as np
import time
from scipy.ndimage import distance_transform_edt, binary_erosion
from inference import load_trained_unet

# Mapping class IDs to anatomical names
CLASS_NAMES = {
    1: "Vertebrae",
    2: "Anterior / Region A",
    3: "Sacrum",
    4: "Intervertebral Discs (IVD)",
    5: "Posterior Elements"
}

RAW_MASK_VALUES = [0, 50, 100, 150, 200, 255]

def compute_metrics(pred_mask, gt_mask, class_idx):
    """Calculates DSC and HD95 for a specific class index."""
    # FIX: Keep arrays as strictly boolean (True/False) to prevent NumPy memory crashes
    pred_bin = (pred_mask == class_idx)
    gt_bin = (gt_mask == class_idx)
    
    pred_sum = pred_bin.sum()
    gt_sum = gt_bin.sum()
    
    # 1. Dice Similarity Coefficient (DSC)
    if pred_sum + gt_sum == 0:
        dice = 1.0
    else:
        intersection = np.logical_and(pred_bin, gt_bin).sum()
        dice = (2.0 * intersection) / (pred_sum + gt_sum)
        
    # 2. 95th Percentile Hausdorff Distance (HD95)
    if pred_sum == 0 and gt_sum == 0:
        hd95 = 0.0
    elif pred_sum == 0 or gt_sum == 0:
        hd95 = 512.0 # Penalty distance for complete mismatch
    else:
        # EDT computes distance to the closest '0'. 
        # By passing ~gt_bin, foreground becomes 0, calculating distance TO the foreground.
        dt_gt = distance_transform_edt(~gt_bin)
        dt_pred = distance_transform_edt(~pred_bin)
        
        # Use XOR (^) to find boundary: pixels that are in the mask but NOT in the eroded mask
        pred_border = pred_bin ^ binary_erosion(pred_bin)
        gt_border = gt_bin ^ binary_erosion(gt_bin)
        
        # Extract distance values strictly at the boolean boundary coordinates (1D array)
        dist_p2g = dt_gt[pred_border]
        dist_g2p = dt_pred[gt_border]
        
        if len(dist_p2g) == 0 or len(dist_g2p) == 0:
            hd95 = 0.0
        else:
            all_distances = np.concatenate([dist_p2g, dist_g2p])
            hd95 = float(np.percentile(all_distances, 95))
            
    return dice, hd95

def run_proposal_benchmark(test_images_dir, test_masks_dir, weights_path, device):
    if not os.path.exists(weights_path):
        print(f"Error: Weights file not found at {weights_path}")
        return

    print(f"Loading model from: {weights_path}")
    model = load_trained_unet(weights_path, device)
    
    image_files = [f for f in os.listdir(test_images_dir) if f.endswith('.png')]
    print(f"Running evaluation on {len(image_files)} unseen test patients...")

    class_dice_scores = {c: [] for c in CLASS_NAMES.keys()}
    class_hd95_scores = {c: [] for c in CLASS_NAMES.keys()}
    inference_times = []

    for filename in image_files:
        base_name = os.path.splitext(filename)[0]
        mask_filename = f"{base_name}M.png"
        
        img_path = os.path.join(test_images_dir, filename)
        mask_path = os.path.join(test_masks_dir, mask_filename)
        
        if not os.path.exists(mask_path):
            continue

        # Load Ground Truth Mask
        gt_raw = cv2.imread(mask_path, cv2.IMREAD_GRAYSCALE)
        gt_resized = cv2.resize(gt_raw, (512, 512), interpolation=cv2.INTER_NEAREST)
        gt_mapped = np.zeros_like(gt_resized)
        for c_idx, raw_val in enumerate(RAW_MASK_VALUES):
            gt_mapped[gt_resized == raw_val] = c_idx

        # Preprocess Input Image
        img_gray = cv2.imread(img_path, cv2.IMREAD_GRAYSCALE)
        img_resized = cv2.resize(img_gray, (512, 512), interpolation=cv2.INTER_LINEAR)
        img_norm = img_resized.astype(np.float32) / 255.0
        img_tensor = torch.from_numpy(np.expand_dims(np.expand_dims(img_norm, axis=0), axis=0)).to(device)

        # Time Inference
        start_t = time.time()
        with torch.no_grad():
            logits = model(img_tensor)
            pred_mask = torch.argmax(logits, dim=1).squeeze(0).cpu().numpy()
        end_t = time.time()
        
        inference_times.append((end_t - start_t) * 1000)

        # Calculate metrics for each class
        for c_idx in CLASS_NAMES.keys():
            d_score, h_score = compute_metrics(pred_mask, gt_mapped, c_idx)
            class_dice_scores[c_idx].append(d_score)
            class_hd95_scores[c_idx].append(h_score)

    # Print Official Report Table
    avg_latency = np.mean(inference_times)
    
    print("\n" + "="*65)
    print("      SPINEVISION AI - PROPOSAL COMPLIANCE BENCHMARK REPORT")
    print("="*65)
    print(f"Model File:          {os.path.basename(weights_path)}")
    print(f"Loss Function:       Dice + Focal Loss (Combined)")
    print(f"Inference Device:    {device.type.upper()}")
    print(f"Mean Latency:        {avg_latency:.2f} ms / slice")
    print("-" * 65)
    print(f"{'Anatomical Class':<28} | {'DSC (Overlap)':<15} | {'HD95 (Boundary px)':<15}")
    print("-" * 65)
    
    overall_dice = []
    overall_hd95 = []
    
    for c_idx, c_name in CLASS_NAMES.items():
        mean_d = np.mean(class_dice_scores[c_idx])
        mean_h = np.mean(class_hd95_scores[c_idx])
        overall_dice.append(mean_d)
        overall_hd95.append(mean_h)
        print(f"{c_name:<28} | {mean_d:<15.4f} | {mean_h:<15.2f}")
        
    print("-" * 65)
    print(f"{'OVERALL MEAN':<28} | {np.mean(overall_dice):<15.4f} | {np.mean(overall_hd95):<15.2f}")
    print("="*65 + "\n")

if __name__ == "__main__":
    # Force CPU to benchmark deployability on standard servers
    DEVICE = torch.device("cpu")
    WEIGHTS_PATH = "./weights/unet_spine_weights_v2.pth" 
    TEST_IMG_DIR = "../data/test_set/Middle_Slice"
    TEST_MASK_DIR = "../data/test_set/Masks"
    
    run_proposal_benchmark(TEST_IMG_DIR, TEST_MASK_DIR, WEIGHTS_PATH, DEVICE)