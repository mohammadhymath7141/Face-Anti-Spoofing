import torch
import torch.nn as nn
import torchvision.models as models


class DualBackboneNet(nn.Module):

    def __init__(self):
        super(DualBackboneNet, self).__init__()

        mobilenet = models.mobilenet_v2(weights="DEFAULT")
        self.mobile_features = mobilenet.features
        self.mobile_pool = nn.AdaptiveAvgPool2d((1,1))

        resnet = models.resnet34(weights="DEFAULT")
        self.resnet_features = nn.Sequential(*list(resnet.children())[:-1])

        mobile_dim = 1280
        resnet_dim = 512

        self.feature_dim = mobile_dim + resnet_dim

        self.classifier = nn.Sequential(
            nn.Linear(self.feature_dim,256),
            nn.ReLU(),
            nn.Dropout(0.4),
            nn.Linear(256,2)
        )

    def extract_features(self,x):

        m = self.mobile_features(x)
        m = self.mobile_pool(m)
        m = m.view(m.size(0),-1)

        r = self.resnet_features(x)
        r = r.view(r.size(0),-1)

        features = torch.cat([m,r],dim=1)

        return features

    def forward(self,x):

        features = self.extract_features(x)

        out = self.classifier(features)

        return out,features