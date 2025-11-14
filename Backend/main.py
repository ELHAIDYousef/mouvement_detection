import cv2
import numpy as np
import simpleaudio as sa
import time
import csv
import os
import uuid
import requests
from datetime import datetime

BACKEND_URL = "http://127.0.0.1:5000/api/security/status"

def play_alert():
    try:
        wave_obj = sa.WaveObject.from_wave_file("alert.wav")
        wave_obj.play()
    except Exception as e:
        print(f"⚠️ Erreur lecture audio: {e}")

def save_frame(frame, movement_id):
    folder = "captures"
    os.makedirs(folder, exist_ok=True)
    filename = f"{folder}/mvt_{movement_id}.jpg"
    cv2.imwrite(filename, frame)
    print(f"📸 Capture enregistrée : {filename}")

def log_movement(movement_id, cam_name="Caméra 1", duration_sec=None, surface_px=None):
    now = datetime.now()
    timestamp = now.strftime("%Y-%m-%d %H:%M:%S")
    filename = "mouvements.csv"
    write_header = not os.path.exists(filename)

    with open(filename, "a", newline="", encoding="utf-8") as csvfile:
        writer = csv.writer(csvfile)
        if write_header:
            writer.writerow(["ID", "Horodatage", "Type d'événement", "Caméra", "Durée (sec)", "Surface détectée (px²)", "Capture"])
        writer.writerow([movement_id, timestamp, "Mouvement détecté", cam_name, round(duration_sec, 2), surface_px, f"captures/mvt_{movement_id}.jpg"])

    print(f"[{timestamp}] Mouvement enregistré ✅ ID = {movement_id} durée = {round(duration_sec, 2)}s")

def is_security_enabled():
    try:
        res = requests.get(BACKEND_URL, timeout=3)
        data = res.json()

        # Mode manuel ON
        if data.get("enabled"):
            return True

        # Mode planifié
        if data.get("schedule_enabled"):
            now = datetime.now().time()
            start = datetime.strptime(data["schedule_start"], "%H:%M").time()
            end = datetime.strptime(data["schedule_end"], "%H:%M").time()

            if start < end:
                return start <= now <= end
            else:  # ex: 22:00 → 06:00 (nuit)
                return now >= start or now <= end

        return False
    except Exception as e:
        print(f"⚠️ Erreur backend: {e}")
        return False

# Initialisation caméra
cap = cv2.VideoCapture(0)
if not cap.isOpened():
    print("❌ Impossible d'ouvrir la caméra")
    exit()

ret, frame1 = cap.read()
ret, frame2 = cap.read()

alert_active = False
movement_timer = 0
movement_start_time = None
movement_id = None
max_surface = 0

while cap.isOpened():
    if not is_security_enabled():
        cv2.imshow("Mode Surveillance (désactivé)", frame1)
        frame1 = frame2
        ret, frame2 = cap.read()
        if cv2.waitKey(10) == ord('q'):
            break
        continue

    # --- Détection mouvements ---
    diff = cv2.absdiff(frame1, frame2)
    gray = cv2.cvtColor(diff, cv2.COLOR_BGR2GRAY)
    blur = cv2.GaussianBlur(gray, (5, 5), 0)
    _, thresh = cv2.threshold(blur, 20, 255, cv2.THRESH_BINARY)
    dilated = cv2.dilate(thresh, None, iterations=3)
    contours, _ = cv2.findContours(dilated, cv2.RETR_TREE, cv2.CHAIN_APPROX_SIMPLE)

    movement_detected = False
    current_surface = 0

    for contour in contours:
        area = cv2.contourArea(contour)
        if area < 1000:
            continue
        movement_detected = True
        current_surface = max(current_surface, int(area))
        (x, y, w, h) = cv2.boundingRect(contour)
        cv2.rectangle(frame1, (x, y), (x + w, y + h), (0, 255, 0), 2)

    if movement_detected and not alert_active:
        print("⚠️ Mouvement détecté → ALERTE")
        play_alert()
        movement_id = str(uuid.uuid4())[:8]
        movement_start_time = time.time()
        max_surface = current_surface
        alert_active = True
        movement_timer = 0

    elif movement_detected and alert_active:
        max_surface = max(max_surface, current_surface)

    elif not movement_detected and alert_active:
        movement_timer += 1
        if movement_timer > 30:
            movement_duration = time.time() - movement_start_time
            save_frame(frame1, movement_id)
            log_movement(movement_id, cam_name="Caméra 1", duration_sec=movement_duration, surface_px=max_surface)
            alert_active = False
            movement_timer = 0
            movement_start_time = None
            movement_id = None
            max_surface = 0
            print("✅ Calme → Alerte réinitialisée")

    cv2.imshow("Détection de mouvement", frame1)
    frame1 = frame2
    ret, frame2 = cap.read()

    if cv2.waitKey(10) == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()
