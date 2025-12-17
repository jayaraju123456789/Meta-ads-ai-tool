import requests
import json

url = "http://localhost:8000/api/v1/auth/register"
data = {
    "email": "testuser2@example.com",
    "password": "password123",
    "full_name": "Test User 2"
}

try:
    response = requests.post(url, json=data)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")
except Exception as e:
    print(f"Error: {e}")
