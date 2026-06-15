import requests
import json
import sys

# Fix Windows console encoding for Thai characters
if sys.platform == "win32":
    sys.stdout.reconfigure(encoding='utf-8')

BASE_URL = "http://localhost:3002/api"

def test_follow():
    # 1. Login
    res = requests.post(f"{BASE_URL}/auth/login", json={"username": "admin", "password": "admin123"})
    if res.status_code not in [200, 201]:
        print(f"Login failed: {res.text}")
        return
    
    token = res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # 2. Get a supplier ID
    res_sup = requests.get(f"{BASE_URL}/suppliers", headers=headers)
    suppliers = res_sup.json().get("data", [])
    if not suppliers:
        print("No suppliers found")
        return
    
    supplier_id = suppliers[0]["id"]
    print(f"Testing with Supplier ID: {supplier_id}")

    # 3. Check initial follow status
    res_status = requests.get(f"{BASE_URL}/suppliers/{supplier_id}/follow-status", headers=headers)
    print(f"Initial Status: {res_status.json()}")

    # 4. Follow
    res_follow = requests.post(f"{BASE_URL}/suppliers/{supplier_id}/follow", headers=headers)
    print(f"Follow Result: {res_follow.status_code} - {res_follow.text}")

    # 5. Check status again
    res_status2 = requests.get(f"{BASE_URL}/suppliers/{supplier_id}/follow-status", headers=headers)
    print(f"Status After Follow: {res_status2.json()}")

    # 6. Unfollow
    res_unfollow = requests.delete(f"{BASE_URL}/suppliers/{supplier_id}/follow", headers=headers)
    print(f"Unfollow Result: {res_unfollow.status_code} - {res_unfollow.text}")

    # 7. Check status again
    res_status3 = requests.get(f"{BASE_URL}/suppliers/{supplier_id}/follow-status", headers=headers)
    print(f"Status After Unfollow: {res_status3.json()}")

if __name__ == "__main__":
    test_follow()
