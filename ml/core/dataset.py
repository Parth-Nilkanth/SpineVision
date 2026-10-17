import os
import cv2
import torch
import numpy as np
from torch.utils.data import Dataset

class SpineSegmentationDataset(Dataset):
    def __init__(self, images_dir, masks_dir, image_size=(512, 512)):
        self.images_dir = images_dir
        self.masks_dir = masks_dir
        self.image_size = image_size
        
        # 1. This must have 'self.' so it can be accessed in __getitem__
        self.raw_mask_values = [0, 50, 100, 150, 200, 255]
        
        raw_image_filenames = [f for f in os.listdir(images_dir) if f.endswith('.png')]
        self.image_filenames = []
        
        for filename in raw_image_filenames:
            base_name = os.path.splitext(filename)[0]
            mask_filename = f"{base_name}M.png"
            
            img_path = os.path.join(self.images_dir, filename)
            mask_path = os.path.join(self.masks_dir, mask_filename)
            
            if os.path.exists(mask_path):
                self.image_filenames.append(filename)
            else:
                print(f"Skipping {filename}: Mask {mask_filename} not found.")

    def __len__(self):
        return len(self.image_filenames)

    def __getitem__(self, idx):
        filename = self.image_filenames[idx]
        base_name = os.path.splitext(filename)[0]
        mask_filename = f"{base_name}M.png"
        
        img_path = os.path.join(self.images_dir, filename)
        mask_path = os.path.join(self.masks_dir, mask_filename)
        
        image = cv2.imread(img_path, cv2.IMREAD_GRAYSCALE)
        mask = cv2.imread(mask_path, cv2.IMREAD_GRAYSCALE)
        
        if image is None or mask is None:
            raise ValueError(f"OpenCV failed to read the files for {filename}. Check the file path.")
        
        image = cv2.resize(image, self.image_size, interpolation=cv2.INTER_LINEAR)
        mask = cv2.resize(mask, self.image_size, interpolation=cv2.INTER_NEAREST)
        
        image = image.astype(np.float32) / 255.0
        image = np.expand_dims(image, axis=0)
        
        mapped_mask = np.zeros_like(mask)
        # 2. Safely accesses the array defined in __init__
        for class_index, raw_val in enumerate(self.raw_mask_values):
            mapped_mask[mask == raw_val] = class_index
            
        image_tensor = torch.from_numpy(image)
        mask_tensor = torch.from_numpy(mapped_mask).long()
        
        return image_tensor, mask_tensor