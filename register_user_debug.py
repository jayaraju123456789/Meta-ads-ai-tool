import requests
import json

url = "http://localhost:8000/api/v1/auth/register"
data = {
    "email": "testuser4@example.com",
    "password": "password123",
    "full_name": "Test User 4"
}

try:
    response = requests.post(url, json=data)
    with open("register_debug.txt", "w") as f:
        f.write(f"Status Code: {response.status_code}\n")
        f.write(f"Response: {response.text}\n")
except Exception as e:
    with open("register_debug.txt", "w") as f:
        f.write(f"Error: {e}\n")
