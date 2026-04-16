import cv2
import torch
import numpy as np
import torchvision.transforms as transforms

from models.dual_backbone import DualBackboneNet
from utils.temporal_voting import TemporalVoting


device = "cuda" if torch.cuda.is_available() else "cpu"

model = DualBackboneNet().to(device)

model.load_state_dict(
    torch.load("../saved_models/dual_dann_model.pth", map_location=device)
)

model.eval()


transform = transforms.Compose([
    transforms.ToPILImage(),
    transforms.Resize((224,224)),
    transforms.ToTensor(),
    transforms.Normalize([0.5]*3,[0.5]*3)
])


voter = TemporalVoting(window_size=10)

cap = cv2.VideoCapture(0)


while True:

    ret, frame = cap.read()

    if not ret:
        break


    img = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

    img = transform(img).unsqueeze(0).to(device)


    with torch.no_grad():

        features = model(img)

        pred = torch.argmax(features, dim=1).item()


    voter.update(pred)

    final_pred = voter.vote()


    if final_pred == 0:
        label = "REAL"
        color = (0,255,0)
    else:
        label = "FAKE"
        color = (0,0,255)


    cv2.putText(
        frame,
        label,
        (50,50),
        cv2.FONT_HERSHEY_SIMPLEX,
        1,
        color,
        2
    )


    cv2.imshow("Face Anti Spoofing", frame)


    if cv2.waitKey(1) & 0xFF == ord('q'):
        break


cap.release()
cv2.destroyAllWindows()