import sys
import os
sys.path.append(os.path.abspath(".."))

import torch
import torchvision
from torch.utils.data import DataLoader, random_split, ConcatDataset
from torchvision import transforms
from models.mobilenetv2 import AntiSpoofNet

device = "cuda" if torch.cuda.is_available() else "cpu"
print("Using device:", device)

# ---------------- TRANSFORM ----------------
transform = transforms.Compose([
    transforms.ToTensor(),
    transforms.Normalize([0.5]*3, [0.5]*3)
])

# ---------------- LOAD DATASETS ----------------
source_dataset = torchvision.datasets.ImageFolder(
    "../data/processed/source",
    transform=transform
)

target_dataset = torchvision.datasets.ImageFolder(
    "../data/processed/target",
    transform=transform
)

combined_dataset = ConcatDataset([source_dataset, target_dataset])

print("Total dataset size:", len(combined_dataset))

# 80-20 split
train_size = int(0.8 * len(combined_dataset))
val_size = len(combined_dataset) - train_size

train_dataset, val_dataset = random_split(
    combined_dataset, [train_size, val_size]
)

train_loader = DataLoader(train_dataset, batch_size=32, shuffle=True)
val_loader = DataLoader(val_dataset, batch_size=32, shuffle=False)

# ---------------- MODEL ----------------
model = AntiSpoofNet().to(device)

# -------- HANDLE CLASS IMBALANCE --------
# Estimate counts
real_count = 12014 + 5
fake_count = 23145 + 2288

total = real_count + fake_count

weights = [
    total / real_count,
    total / fake_count
]

weights = torch.FloatTensor(weights).to(device)

criterion = torch.nn.CrossEntropyLoss(weight=weights)
optimizer = torch.optim.Adam(model.parameters(), lr=1e-4)

epochs = 5
best_val_acc = 0

for epoch in range(epochs):
    print(f"\n🚀 Epoch {epoch+1}/{epochs}")

    model.train()
    running_loss = 0

    for batch_idx, (x, y) in enumerate(train_loader):
        x, y = x.to(device), y.to(device)

        outputs = model(x)
        loss = criterion(outputs, y)

        optimizer.zero_grad()
        loss.backward()
        optimizer.step()

        running_loss += loss.item()

        if batch_idx % 50 == 0:
            print(f"Train Batch {batch_idx} | Loss: {loss.item():.4f}")

    train_loss = running_loss / len(train_loader)

    # -------- VALIDATION --------
    model.eval()
    correct = 0
    total_samples = 0

    with torch.no_grad():
        for x, y in val_loader:
            x, y = x.to(device), y.to(device)
            outputs = model(x)
            _, predicted = torch.max(outputs, 1)

            total_samples += y.size(0)
            correct += (predicted == y).sum().item()

    val_acc = 100 * correct / total_samples

    print(f"✅ Train Loss: {train_loss:.4f}")
    print(f"🎯 Validation Accuracy: {val_acc:.2f}%")

    if val_acc > best_val_acc:
        best_val_acc = val_acc
        torch.save(model.state_dict(), "../saved_models/baseline.pth")
        print("💾 Best model saved")

print("\n🎉 Full Replay + CASIA Training Completed")