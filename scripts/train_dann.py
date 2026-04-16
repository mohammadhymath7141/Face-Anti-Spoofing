import sys
import os
sys.path.append(os.path.abspath(".."))

import torch
import torchvision
import numpy as np

from itertools import cycle
from torch.utils.data import DataLoader, Subset
from torchvision import transforms

from models.mobilenetv2 import AntiSpoofNet
from models.domain_classifier import DomainClassifier
from models.dann import GradientReversal


# ------------------------
# DEVICE
# ------------------------
device = "cuda" if torch.cuda.is_available() else "cpu"
print("Using device:", device)


# ------------------------
# TRANSFORMS
# ------------------------
transform = transforms.Compose([
    transforms.Resize((224,224)),
    transforms.ToTensor(),
    transforms.Normalize([0.5]*3,[0.5]*3)
])


# ------------------------
# DATASETS
# ------------------------
source_dataset = torchvision.datasets.ImageFolder(
    "../data/processed/source",
    transform=transform
)

target_dataset = torchvision.datasets.ImageFolder(
    "../data/processed/target",
    transform=transform
)

print("Source images:", len(source_dataset))
print("Target images:", len(target_dataset))


# ------------------------
# REDUCE DATASET SIZE
# ------------------------
subset_size = 8000

source_subset = min(subset_size, len(source_dataset))
target_subset = min(subset_size, len(target_dataset))

source_idx = np.random.choice(len(source_dataset), source_subset, replace=False)
target_idx = np.random.choice(len(target_dataset), target_subset, replace=False)

source_dataset = Subset(source_dataset, source_idx)
target_dataset = Subset(target_dataset, target_idx)


# ------------------------
# DATALOADERS
# ------------------------
batch_size = 32

source_loader = DataLoader(
    source_dataset,
    batch_size=batch_size,
    shuffle=True
)

target_loader = DataLoader(
    target_dataset,
    batch_size=batch_size,
    shuffle=True
)

print("Source batches:", len(source_loader))

target_iter = cycle(target_loader)


# ------------------------
# MODELS
# ------------------------
F = AntiSpoofNet().to(device)
C = torch.nn.Linear(1280,2).to(device)
D = DomainClassifier().to(device)


criterion = torch.nn.CrossEntropyLoss()

optimizer = torch.optim.Adam(
    list(F.parameters()) +
    list(C.parameters()) +
    list(D.parameters()),
    lr=1e-4
)


# ------------------------
# TRAINING
# ------------------------
epochs = 3

for epoch in range(epochs):

    print(f"\n🚀 Starting DANN Epoch {epoch+1}/{epochs}")

    for batch_idx,(xs,ys) in enumerate(source_loader):

        xs,ys = xs.to(device),ys.to(device)

        xt,_ = next(target_iter)
        xt = xt.to(device)


        # SOURCE FORWARD
        fs = F(xs)
        class_pred = C(fs)
        class_loss = criterion(class_pred,ys)


        # TARGET FORWARD
        ft = F(xt)


        # DOMAIN CLASSIFICATION
        f_all = torch.cat([fs,ft],dim=0)

        domain_labels = torch.cat([
            torch.zeros(fs.size(0)),
            torch.ones(ft.size(0))
        ]).long().to(device)

        f_rev = GradientReversal.apply(f_all,1.0)

        domain_pred = D(f_rev)

        domain_loss = criterion(domain_pred,domain_labels)


        # TOTAL LOSS
        loss = class_loss + domain_loss


        optimizer.zero_grad()
        loss.backward()
        optimizer.step()


        if batch_idx % 10 == 0:
            print(
                f"Epoch {epoch+1} | Batch {batch_idx} | "
                f"Class Loss: {class_loss.item():.4f} | "
                f"Domain Loss: {domain_loss.item():.4f}"
            )


# ------------------------
# SAVE MODEL
# ------------------------
os.makedirs("../saved_models",exist_ok=True)

torch.save(F.state_dict(),"../saved_models/dann_feature.pth")

print("\n🎉 DANN Training Finished Successfully")