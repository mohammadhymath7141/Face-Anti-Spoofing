import cv2
import mediapipe as mp
import numpy as np

mp_face = mp.solutions.face_mesh

class BlinkDetector:

    def __init__(self):

        self.mesh = mp_face.FaceMesh(
            max_num_faces=1,
            refine_landmarks=True
        )

        self.threshold = 0.20

    def detect(self,frame):

        rgb = cv2.cvtColor(frame,cv2.COLOR_BGR2RGB)

        res = self.mesh.process(rgb)

        if not res.multi_face_landmarks:
            return False

        lm = res.multi_face_landmarks[0].landmark

        eye = [
            lm[33],lm[160],lm[158],
            lm[133],lm[153],lm[144]
        ]

        def dist(a,b):
            return np.linalg.norm(
                np.array([a.x,a.y])-np.array([b.x,b.y])
            )

        ear = (dist(eye[1],eye[5])+dist(eye[2],eye[4]))/(2*dist(eye[0],eye[3]))

        return ear < self.threshold