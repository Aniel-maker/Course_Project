import smtplib
from email.mime.text import MIMEText
from flask import Flask, request, jsonify, render_template
import json
from flask_cors import CORS
from collections import deque
from datetime import datetime

def send_email_alert(subject, body):
    sender_email = "ryannnnas@gmail.com"
    receiver_email = "doxaodoi222@gmail.com"
    password = "nurn ujjf agdq xdms"  # Your app password here

    msg = MIMEText(body)
    msg['Subject'] = subject
    msg['From'] = sender_email
    msg['To'] = receiver_email

    try:
        with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
            server.login(sender_email, password)
            server.send_message(msg)
        print("Email alert sent!")
    except Exception as e:
        print("Error sending email:", e)

app = Flask(__name__)
CORS(app)

# Store last 100 readings in memory for graphing
sensor_history = deque(maxlen=100)

THRESHOLDS = {
    "mq135": 1000,
    "temperature": 30,
    "humidity": 75
}

@app.route('/')
def index():
    return render_template('dashboard.html')

@app.route('/api/sensor-data', methods=['POST'])
def receive_sensor_data():
    data = request.get_json()

    # Add timestamp for each reading
    data['timestamp'] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    # Append to history
    sensor_history.append(data)

    # Save only the latest reading for persistence (optional)
    with open('sensor_data.json', 'w') as f:
        json.dump(data, f)

    print("Data received:", data)

    # Check thresholds for alerts
    alerts = []
    if data.get("mq135", 0) > THRESHOLDS["mq135"]:
        alerts.append(f"High Air Pollutants: {data['mq135']} ppm")
    if data.get("temperature", 0) > THRESHOLDS["temperature"]:
        alerts.append(f"High Temperature: {data['temperature']} °C")
    if data.get("humidity", 0) > THRESHOLDS["humidity"]:
        alerts.append(f"High Humidity: {data['humidity']}%")

    if alerts:
        send_email_alert("⚠️ Air Quality Alert", "\n".join(alerts))

    return jsonify({"message": "Data received successfully"})

@app.route('/api/sensor-data', methods=['GET'])
def get_sensor_data():
    # Return last 100 readings for graphing
    return jsonify(list(sensor_history))

if __name__ == '__main__':
    # Run the app so it listens on all IPs on port 5000
    app.run(host='0.0.0.0', port=5000, debug=True)
