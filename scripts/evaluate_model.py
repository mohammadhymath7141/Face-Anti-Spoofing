import sys
import os
sys.path.append(os.path.abspath(".."))

import torch
import torchvision
from torch.utils.data import DataLoader, ConcatDataset
from torchvision import transforms
from sklearn.metrics import confusion_matrix, classification_report
import numpy as np
from models.mobilenetv2 import AntiSpoofNet

device = "cuda" if torch.cuda.is_available() else "cpu"

# ---------------- TRANSFORM ----------------
transform = transforms.Compose([
    transforms.ToTensor(),
    transforms.Normalize([0.5]*3, [0.5]*3)
])

# ---------------- LOAD DATA ----------------
source_dataset = torchvision.datasets.ImageFolder(
    "../data/processed/source",
    transform=transform
)

target_dataset = torchvision.datasets.ImageFolder(
    "../data/processed/target",
    transform=transform
)

dataset = ConcatDataset([source_dataset, target_dataset])

loader = DataLoader(dataset, batch_size=32, shuffle=False)

# ---------------- LOAD MODEL ----------------
model = AntiSpoofNet().to(device)
model.load_state_dict(torch.load("../saved_models/baseline.pth", map_location=device))
model.eval()

all_preds = []
all_labels = []

with torch.no_grad():
    for x, y in loader:
        x = x.to(device)
        outputs = model(x)
        _, predicted = torch.max(outputs, 1)

        all_preds.extend(predicted.cpu().numpy())
        all_labels.extend(y.numpy())

# ---------------- METRICS ----------------
cm = confusion_matrix(all_labels, all_preds)
report = classification_report(all_labels, all_preds, target_names=["REAL", "FAKE"])

print("\n===== CONFUSION MATRIX =====")
print(cm)

print("\n===== CLASSIFICATION REPORT =====")
print(report)