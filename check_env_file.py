import os

env_path = r"c:\Users\jaira\meta-ads-ai-tool\.env.local"

print("=" * 60)
print("Checking .env.local file")
print("=" * 60)

if os.path.exists(env_path):
    print(f"✅ File exists at: {env_path}")
    print(f"File size: {os.path.getsize(env_path)} bytes")
    print("\nReading contents...")
    print("-" * 60)
    
    with open(env_path, 'r') as f:
        lines = f.readlines()
        for i, line in enumerate(lines, 1):
            # Mask sensitive values
            if '=' in line and not line.strip().startswith('#'):
                key, value = line.split('=', 1)
                masked_value = value[:30] + '...' if len(value) > 30 else value
                print(f"{i}: {key}={masked_value}", end='')
            else:
                print(f"{i}: {line}", end='')
    
    print("-" * 60)
    
    # Check for specific keys
    print("\nChecking for required keys:")
    with open(env_path, 'r') as f:
        content = f.read()
        required_keys = [
            'GOOGLE_CLIENT_ID',
            'NEXT_PUBLIC_GOOGLE_CLIENT_ID',
            'GOOGLE_SECRET',
            'META_APP_ID',
            'META_APP_SECRET',
            'MONGODB_URI'
        ]
        for key in required_keys:
            if key in content:
                print(f"  ✅ {key} found")
            else:
                print(f"  ❌ {key} NOT found")
else:
    print(f"❌ File NOT found at: {env_path}")

print("=" * 60)
