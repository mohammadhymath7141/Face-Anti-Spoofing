import torch
import torch.nn as nn
import torchvision.models as models


class AntiSpoofNet(nn.Module):

    def __init__(self):
        super(AntiSpoofNet, self).__init__()

        mobilenet = models.mobilenet_v2(weights="DEFAULT")

        self.features = mobilenet.features
        self.pool = nn.AdaptiveAvgPool2d((1,1))

    def forward(self, x):

        x = self.features(x)

        x = self.pool(x)

        x = x.view(x.size(0), -1)

        return x