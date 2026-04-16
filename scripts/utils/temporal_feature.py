import numpy as np

class TemporalFeatureConsistency:

    def __init__(self,window_size=10):

        self.window_size = window_size
        self.features = []

    def cosine(self,a,b):

        return np.dot(a,b)/(np.linalg.norm(a)*np.linalg.norm(b)+1e-8)

    def update(self,feature):

        self.features.append(feature)

        if len(self.features) > self.window_size:
            self.features.pop(0)

    def score(self):

        if len(self.features)<2:
            return 0

        sims = []

        for i in range(1,len(self.features)):

            sim = self.cosine(
                self.features[i],
                self.features[i-1]
            )

            sims.append(sim)

        return np.mean(sims)