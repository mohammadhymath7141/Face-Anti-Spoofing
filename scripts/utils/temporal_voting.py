import numpy as np

class TemporalVoting:

    def __init__(self,window_size=10):

        self.window_size = window_size
        self.history = []

    def update(self,pred):

        self.history.append(pred)

        if len(self.history) > self.window_size:
            self.history.pop(0)

    def vote(self):

        if len(self.history)==0:
            return None

        counts = np.bincount(self.history)

        return np.argmax(counts)