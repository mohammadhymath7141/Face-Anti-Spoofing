import numpy as np

class ProbabilityBuffer:

    def __init__(self,window_size=10):

        self.window_size = window_size
        self.buffer = []

    def update(self,prob):

        self.buffer.append(prob)

        if len(self.buffer) > self.window_size:
            self.buffer.pop(0)

    def average(self):

        if len(self.buffer)==0:
            return None

        return np.mean(self.buffer,axis=0)