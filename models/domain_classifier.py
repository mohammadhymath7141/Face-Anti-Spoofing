import torch
import torch.nn as nn


class DomainClassifier(nn.Module):

    def __init__(self):
        super(DomainClassifier,self).__init__()

        self.net = nn.Sequential(
            nn.Linear(1792,256),
            nn.ReLU(),
            nn.Linear(256,2)
        )

    def forward(self,x):
        return self.net(x)