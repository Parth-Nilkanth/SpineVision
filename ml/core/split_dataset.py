# ml/split_dataset.py
import os
import shutil
import random

def create_holdout_test_set(
    images_dir, 
    masks_dir, 
    test_img_dir, 
    test_mask_dir, 
    num_test_samples=50, 
    seed=42
):
    random.seed(seed)
    
    # Create target test directories
    os.makedirs(test_img_dir, exist_ok=True)
    os.makedirs(test_mask_dir, exist_ok=True)
    
    # Get all valid image filenames
    all_images = [f for f in os.listdir(images_dir) if f.endswith('.png')]
    
    # Select random files for the holdout test set
    test_files = random.sample(all_images, min(num_test_samples, len(all_images)))
    
    print(f"Moving {len(test_files)} patient cases to permanent hold-out test set...")
    
    moved_count = 0
    for filename in test_files:
        base_name = os.path.splitext(filename)[0]
        
        mask_filename = f"{base_name}M.png"
        xml_filename = f"{base_name}.xml"
        
        src_img = os.path.join(images_dir, filename)
        src_mask = os.path.join(masks_dir, mask_filename)
        src_xml = os.path.join(masks_dir, xml_filename) # XML lives in Masks directory
        
        dst_img = os.path.join(test_img_dir, filename)
        dst_mask = os.path.join(test_mask_dir, mask_filename)
        dst_xml = os.path.join(test_mask_dir, xml_filename)
        
        # Move image, mask, and XML if present
        if os.path.exists(src_img) and os.path.exists(src_mask):
            shutil.move(src_img, dst_img)
            shutil.move(src_mask, dst_mask)
            
            if os.path.exists(src_xml):
                shutil.move(src_xml, dst_xml)
                
            moved_count += 1

    print(f"Separation complete! Moved {moved_count} patient sets (.png, M.png, .xml) to 'data/test_set/'.")

if __name__ == "__main__":
    RAW_IMG_DIR = "../data/raw/LSS_MRI_AISSLab/Segmentation/Middle_Slice"
    RAW_MASK_DIR = "../data/raw/LSS_MRI_AISSLab/Segmentation/Masks"
    
    TEST_IMG_DIR = "../data/test_set/Middle_Slice"
    TEST_MASK_DIR = "../data/test_set/Masks"
    
    create_holdout_test_set(
        RAW_IMG_DIR, RAW_MASK_DIR,
        TEST_IMG_DIR, TEST_MASK_DIR
    )