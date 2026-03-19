# SentinelVision: AI-Powered Movement Detection System

SentinelVision is a full-stack security solution that leverages **OpenCV** for real-time computer vision and a **React/Flask** architecture to provide a synchronized security dashboard. The system detects motion, captures evidence, triggers audible alerts, and allows for remote management via a secure web interface.


## Core Features

### Intelligent Detection (Computer Vision)
* **Real-Time Processing:** Uses Gaussian blurring and frame differencing to identify movement with high precision.
* **Dynamic Contours:** Automatically draws bounding boxes around moving objects and calculates their surface area (px²).
* **Evidence Capture:** Automatically saves high-resolution `.jpg` snapshots of detected movement for later review.
* **Audio Deterrence:** Triggers localized WAV alerts immediately upon detection.

### Command Center (Web Dashboard)
* **Security Control:** Toggle the surveillance system remotely or set automated schedules (e.g., active only from 22:00 to 06:00).
* **Live Notifications:** Real-time "Toast" alerts notify the user of new detections without refreshing the page.
* **Advanced Filtering:** Filter logs by date range, movement duration, or detection surface area.
* **Data Export:** One-click export of security logs to **CSV** or **PDF** formats for reporting.
* **Adaptive UI:** Fully responsive design with **Dark/Light mode** persistence.

### Enterprise-Grade Security
* **Authentication:** Secure login system with SHA-256 password hashing.
* **Protected Routes:** Frontend routes are guarded, ensuring only authenticated users can access sensitive security data or controls.
* **Session Management:** Flask-based session handling with credential support.

## Technical Stack

| Component | Technology |
| :--- | :--- |
| **CV Engine** | Python, OpenCV, SimpleAudio |
| **Backend API** | Flask, Flask-CORS, CSV/JSON Storage |
| **Frontend** | React 18, TypeScript, Vite |
| **Styling** | Tailwind CSS, Shadcn/UI, Lucide Icons |
| **Data Viz** | Recharts, Date-fns |

## Project Structure

```text
├── Backend/
│   ├── main.py          # OpenCV Detection Engine (The "Eyes")
│   ├── app.py           # Flask REST API (The "Brain")
│   ├── movements.csv    # Persistent movement logs
│   └── captures/        # Directory for movement snapshots
└── Frontend/
    ├── src/
    │   ├── App.tsx      # Main Dashboard Logic
    │   ├── components/  # UI Components (SecurityControl, Filters, etc.)
    │   └── contexts/    # Auth and Theme state management
    └── package.json     # Frontend dependencies
```

## Installation & Setup

### 1. Backend Setup
```bash
cd Backend
# Install dependencies (opencv-python, flask, flask-cors, simpleaudio, requests)
pip install -r requirements.txt 
# Start the API
python app.py
# In a separate terminal, start the camera engine
python main.py
```

### 2. Frontend Setup
```bash
cd Frontend
# Install dependencies
npm install
# Start the development server
npm run dev
```

## Usage
1.  **Login:** Access the dashboard at `localhost:5173`. Default credentials: `admin` / `admin123`.
2.  **Activate:** Use the **Security Control** card to enable the camera. The system will start monitoring only when enabled.
3.  **Monitor:** Watch the "Mouvements Détectés" table update in real-time as the camera picks up activity.
4.  **Review:** Click "Voir détails" on any log entry to view the captured image and specific metrics (duration, surface area).
