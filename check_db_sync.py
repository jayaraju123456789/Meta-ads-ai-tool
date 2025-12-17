from pymongo import MongoClient

def check_users():
    try:
        client = MongoClient("mongodb://localhost:27017")
        db = client.meta_ads_tool
        users = list(db.users.find().limit(100))
        with open("db_users.txt", "w") as f:
            f.write(f"Found {len(users)} users:\n")
            for user in users:
                f.write(f"Email: {user.get('email')}, Active: {user.get('is_active')}\n")
    except Exception as e:
        with open("db_users.txt", "w") as f:
            f.write(f"Error: {e}")

if __name__ == "__main__":
    check_users()
