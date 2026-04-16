import os
import cv2

VIDEO_FOLDER = "../data/raw/replay_attack/fake"
OUTPUT_FOLDER = "../data/raw/replay_attack/fake_frames"

os.makedirs(OUTPUT_FOLDER, exist_ok=True)

frame_count = 0

for video_name in os.listdir(VIDEO_FOLDER):
    if video_name.endswith((".mp4", ".mov", ".MOV")):
        video_path = os.path.join(VIDEO_FOLDER, video_name)
        cap = cv2.VideoCapture(video_path)

        frame_id = 0
        while True:
            ret, frame = cap.read()
            if not ret:
                break

            # SAVE EVERY FRAME (MAXIMUM)
            out_name = f"{video_name}_{frame_id}.jpg"
            cv2.imwrite(os.path.join(OUTPUT_FOLDER, out_name), frame)

            frame_count += 1
            frame_id += 1

        cap.release()

print("Total extracted frames:", frame_count)