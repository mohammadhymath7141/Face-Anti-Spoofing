import sys
import os
sys.path.append(os.path.abspath(".."))

import torch
import torchvision
from torch.utils.data import DataLoader, random_split, ConcatDataset
from torchvision import transforms

from models.dual_backbone import DualBackboneNet


device = "cuda" if torch.cuda.is_available() else "cpu"
print("Using device:", device)


# -------- IMAGE TRANSFORM --------
transform = transforms.Compose([
    transforms.ToTensor(),
    transforms.Normalize([0.5]*3, [0.5]*3)
])


# -------- DATASETS --------
source_dataset = torchvision.datasets.ImageFolder(
    "../data/processed/source",
    transform=transform
)

target_dataset = torchvision.datasets.ImageFolder(
    "../data/processed/target",
    transform=transform
)

combined_dataset = ConcatDataset([source_dataset, target_dataset])

print("Total dataset:", len(combined_dataset))


# -------- SPLIT DATA --------
train_size = int(0.8 * len(combined_dataset))
val_size = len(combined_dataset) - train_size

train_dataset, val_dataset = random_split(
    combined_dataset,
    [train_size, val_size]
)


train_loader = DataLoader(train_dataset, batch_size=32, shuffle=True)
val_loader = DataLoader(val_dataset, batch_size=32)


# -------- MODEL --------
model = DualBackboneNet().to(device)


# -------- LOSS --------
criterion = torch.nn.CrossEntropyLoss()
optimizer = torch.optim.Adam(model.parameters(), lr=1e-4)

epochs = 5
best_acc = 0


for epoch in range(epochs):

    print(f"\n🚀 Epoch {epoch+1}/{epochs}")

    model.train()
    running_loss = 0

    for batch_idx, (x, y) in enumerate(train_loader):

        x = x.to(device)
        y = y.to(device)

        outputs = model(x)

        loss = criterion(outputs, y)

        optimizer.zero_grad()
        loss.backward()
        optimizer.step()

        running_loss += loss.item()

        if batch_idx % 50 == 0:
            print(f"Batch {batch_idx} | Loss {loss.item():.4f}")


    # -------- VALIDATION --------
    model.eval()

    correct = 0
    total = 0

    with torch.no_grad():

        for x, y in val_loader:

            x = x.to(device)
            y = y.to(device)

            outputs = model(x)

            _, pred = torch.max(outputs, 1)

            total += y.size(0)
            correct += (pred == y).sum().item()

    acc = 100 * correct / total

    print("Validation Accuracy:", acc)

    if acc > best_acc:
        best_acc = acc

        torch.save(
            model.state_dict(),
            "../saved_models/dual_backbone.pth"
        )

        print("💾 Best dual model saved")


print("\n🎉 Dual Backbone Training Completed")