import os
import cv2
from face_crop import crop_face

SRC = "../data/raw/casia_fasd"
TGT = "../data/raw/replay_attack"

OUT_SRC = "../data/processed/source"
OUT_TGT = "../data/processed/target"

# Create folders safely
for base in [OUT_SRC, OUT_TGT]:
    for label in ["real", "fake"]:
        os.makedirs(os.path.join(base, label), exist_ok=True)

print("\n===== Processing FULL CASIA =====")

for label in ["real", "fake"]:
    src_folder = os.path.join(SRC, label)
    out_folder = os.path.join(OUT_SRC, label)

    count = 0
    for img_name in os.listdir(src_folder):
        img_path = os.path.join(src_folder, img_name)
        img = cv2.imread(img_path)

        if img is None:
            continue

        face = crop_face(img)
        if face is None:
            continue

        face = cv2.resize(face, (224, 224))
        cv2.imwrite(os.path.join(out_folder, img_name), face)
        count += 1

    print(f"{label}: {count} images processed")

print("\n===== Processing REPLAY =====")

for label in ["real", "fake"]:
    src_folder = os.path.join(TGT, label)
    out_folder = os.path.join(OUT_TGT, label)

    count = 0
    for img_name in os.listdir(src_folder):
        img_path = os.path.join(src_folder, img_name)
        img = cv2.imread(img_path)

        if img is None:
            continue

        img = cv2.resize(img, (224, 224))
        cv2.imwrite(os.path.join(out_folder, img_name), img)
        count += 1

    print(f"{label}: {count} images processed")

print("\n✅ Full dataset preprocessing completed successfully")