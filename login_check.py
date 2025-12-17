import requests

url = "http://localhost:8000/api/v1/auth/token"
data = {
    "username": "testuser2@example.com",
    "password": "password123"
}

try:
    response = requests.post(url, data=data)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")
except Exception as e:
    print(f"Error: {e}")
