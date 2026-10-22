# ml/train_unet.py
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader, random_split
import segmentation_models_pytorch as smp
from dataset import SpineSegmentationDataset
import os

# 1. Configuration & Hyperparameters
BATCH_SIZE = 8
EPOCHS = 20
LEARNING_RATE = 1e-4
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
MODEL_SAVE_PATH = "./unet_spine_weights_v2.pth"

# Custom Combined Loss Class (Dice + Focal)
class DiceFocalLoss(nn.Module):
    def __init__(self, mode='multiclass'):
        super(DiceFocalLoss, self).__init__()
        # Dice Loss optimizes pixel overlap
        self.dice = smp.losses.DiceLoss(mode=mode)
        # Focal Loss penalizes hard-to-classify boundary pixels
        self.focal = smp.losses.FocalLoss(mode=mode)

    def forward(self, y_pred, y_true):
        return self.dice(y_pred, y_true) + self.focal(y_pred, y_true)

def main():
    print(f"Training on device: {DEVICE}")

    # 2. Load Dataset (Colab Paths)
    full_dataset = SpineSegmentationDataset(
        images_dir='/content/data1/LSS_MRI_AISSLab/Segmentation/Middle_Slice', 
        masks_dir='/content/data1/LSS_MRI_AISSLab/Segmentation/Masks'
    )
    
    # Split into 80% training and 20% validation
    train_size = int(0.8 * len(full_dataset))
    val_size = len(full_dataset) - train_size
    
    # Lock the random seed so the split is reproducible
    generator = torch.Generator().manual_seed(42)
    
    train_dataset, val_dataset = random_split(
        full_dataset, 
        [train_size, val_size], 
        generator=generator
    )
    
    train_loader = DataLoader(train_dataset, batch_size=BATCH_SIZE, shuffle=True)
    val_loader = DataLoader(val_dataset, batch_size=BATCH_SIZE, shuffle=False)
    
    print(f"Dataset Split: {train_size} Train | {val_size} Validation")

    # 3. Initialize Model, Combined Loss, and Optimizer
    # 6 Classes: Background, Vertebrae, IVDs, Sacrum, Posterior A, Posterior B
    model = smp.Unet(
        encoder_name="resnet34", 
        encoder_weights="imagenet", 
        in_channels=1, 
        classes=6, 
    ).to(DEVICE)
    
    # Replace CrossEntropyLoss with Combined Dice + Focal Loss
    criterion = DiceFocalLoss(mode='multiclass')
    optimizer = optim.Adam(model.parameters(), lr=LEARNING_RATE)

    # 4. The Training Loop
    best_val_loss = float('inf')
    
    for epoch in range(EPOCHS):
        model.train()
        train_loss = 0.0
        
        for images, masks in train_loader:
            images, masks = images.to(DEVICE), masks.to(DEVICE)
            
            optimizer.zero_grad()
            outputs = model(images)
            
            loss = criterion(outputs, masks)
            loss.backward()
            optimizer.step()
            
            # Accumulate batch loss
            train_loss += loss.item() * images.size(0)
            
        train_loss /= len(train_loader.dataset)
        
        # 5. Validation Step
        model.eval()
        val_loss = 0.0
        with torch.no_grad():
            for images, masks in val_loader:
                images, masks = images.to(DEVICE), masks.to(DEVICE)
                outputs = model(images)
                loss = criterion(outputs, masks)
                
                # Accumulate validation batch loss
                val_loss += loss.item() * images.size(0)
                
        val_loss /= len(val_loader.dataset)
        print(f"Epoch {epoch+1}/{EPOCHS} | Train Loss: {train_loss:.4f} | Val Loss: {val_loss:.4f}")
        
        # Save the best model weights
        if val_loss < best_val_loss:
            best_val_loss = val_loss
            torch.save(model.state_dict(), MODEL_SAVE_PATH)
            print(f"--> Saved best model checkpoint to {MODEL_SAVE_PATH}")

    print("Training Complete.")

if __name__ == "__main__":
    main()