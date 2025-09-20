import requests

url = 'http://127.0.0.1:5000/api/sensor-data'

sample_data = {
    "mq135": 450,       # ppm
    "temperature": 28,  # °C
    "humidity": 60      # %
}

response = requests.post(url, json=sample_data)
print(response.json())
