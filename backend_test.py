import requests
import sys
import json
from datetime import datetime

class LoyaltyPlatformTester:
    def __init__(self, base_url="https://points-pro.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.platform_token = None
        self.company_token = None
        self.customer_token = None
        self.test_company_id = None
        self.test_customer_id = None
        self.tests_run = 0
        self.tests_passed = 0

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}
        
        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return success, response.json()
                except:
                    return success, {"message": "success"}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    # Authentication Tests
    def test_platform_admin_register(self):
        """Test platform admin registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        success, response = self.run_test(
            "Platform Admin Register",
            "POST",
            "auth/register",
            200,
            data={
                "email": f"admin_{timestamp}@test.com",
                "password": "TestPass123!",
                "role": "platform_admin"
            }
        )
        if success and 'token' in response:
            self.platform_token = response['token']
            return True
        return False

    def test_platform_admin_login(self):
        """Test platform admin login"""
        timestamp = datetime.now().strftime('%H%M%S')
        admin_email = f"admin_{timestamp}@test.com"
        
        # Register first
        self.run_test(
            "Platform Admin Register",
            "POST",
            "auth/register",
            200,
            data={
                "email": admin_email,
                "password": "TestPass123!",
                "role": "platform_admin"
            }
        )
        
        # Then login
        success, response = self.run_test(
            "Platform Admin Login",
            "POST",
            "auth/login",
            200,
            data={
                "email": admin_email,
                "password": "TestPass123!"
            }
        )
        if success and 'token' in response:
            self.platform_token = response['token']
            return True
        return False

    def test_auth_me(self):
        """Test getting current user info"""
        if not self.platform_token:
            return False
        
        success, response = self.run_test(
            "Get Current User",
            "GET",
            "auth/me",
            200,
            headers={
                'Authorization': f'Bearer {self.platform_token}',
                'Content-Type': 'application/json'
            }
        )
        return success

    # Company Management Tests
    def test_create_company(self):
        """Test creating a company with loyalty rules"""
        if not self.platform_token:
            return False
        
        timestamp = datetime.now().strftime('%H%M%S')
        success, response = self.run_test(
            "Create Company",
            "POST",
            "admin/companies",
            200,
            data={
                "name": f"Test Spa {timestamp}",
                "subdomain": f"testspa{timestamp}",
                "primary_color": "#0F172A",
                "secondary_color": "#64748B",
                "logo_url": "",
                "banner_url": "",
                "loyalty_rule": {
                    "visits_required": 6,
                    "reward_type": "free_service",
                    "reset_after_reward": True
                }
            },
            headers={
                'Authorization': f'Bearer {self.platform_token}',
                'Content-Type': 'application/json'
            }
        )
        if success:
            self.test_company_id = response.get('id')
        return success

    def test_get_companies(self):
        """Test getting all companies"""
        if not self.platform_token:
            return False
        
        success, response = self.run_test(
            "Get All Companies",
            "GET",
            "admin/companies",
            200,
            headers={
                'Authorization': f'Bearer {self.platform_token}',
                'Content-Type': 'application/json'
            }
        )
        return success

    def test_platform_stats(self):
        """Test getting platform statistics"""
        if not self.platform_token:
            return False
        
        success, response = self.run_test(
            "Get Platform Stats",
            "GET",
            "admin/stats",
            200,
            headers={
                'Authorization': f'Bearer {self.platform_token}',
                'Content-Type': 'application/json'
            }
        )
        return success

    # Company Admin Tests
    def test_company_admin_register(self):
        """Test company admin registration"""
        if not self.test_company_id:
            return False
        
        timestamp = datetime.now().strftime('%H%M%S')
        success, response = self.run_test(
            "Company Admin Register",
            "POST",
            "auth/register",
            200,
            data={
                "email": f"companyadmin_{timestamp}@test.com",
                "password": "TestPass123!",
                "role": "company_admin",
                "company_id": self.test_company_id
            }
        )
        if success and 'token' in response:
            self.company_token = response['token']
            return True
        return False

    def test_create_customer(self):
        """Test creating a customer"""
        if not self.company_token:
            return False
        
        timestamp = datetime.now().strftime('%H%M%S')
        success, response = self.run_test(
            "Create Customer",
            "POST",
            "customers",
            200,
            data={
                "name": f"John Doe {timestamp}",
                "email": f"customer_{timestamp}@test.com",
                "phone": "555-0123",
                "birthday": "1990-05-15"
            },
            headers={
                'Authorization': f'Bearer {self.company_token}',
                'Content-Type': 'application/json'
            }
        )
        if success:
            self.test_customer_id = response.get('id')
        return success

    def test_get_customers(self):
        """Test getting customers for company"""
        if not self.company_token:
            return False
        
        success, response = self.run_test(
            "Get Customers",
            "GET",
            "customers",
            200,
            headers={
                'Authorization': f'Bearer {self.company_token}',
                'Content-Type': 'application/json'
            }
        )
        return success

    def test_record_visit(self):
        """Test recording a customer visit"""
        if not self.company_token or not self.test_customer_id:
            return False
        
        success, response = self.run_test(
            "Record Visit",
            "POST",
            "visits",
            200,
            data={
                "customer_id": self.test_customer_id,
                "notes": "Test visit"
            },
            headers={
                'Authorization': f'Bearer {self.company_token}',
                'Content-Type': 'application/json'
            }
        )
        return success

    def test_get_visits(self):
        """Test getting visits for company"""
        if not self.company_token:
            return False
        
        success, response = self.run_test(
            "Get Visits",
            "GET",
            "visits",
            200,
            headers={
                'Authorization': f'Bearer {self.company_token}',
                'Content-Type': 'application/json'
            }
        )
        return success

    def test_company_stats(self):
        """Test getting company statistics"""
        if not self.company_token:
            return False
        
        success, response = self.run_test(
            "Get Company Stats",
            "GET",
            "stats",
            200,
            headers={
                'Authorization': f'Bearer {self.company_token}',
                'Content-Type': 'application/json'
            }
        )
        return success

    # Customer Tests
    def test_customer_register(self):
        """Test customer registration"""
        if not self.test_company_id:
            return False
        
        timestamp = datetime.now().strftime('%H%M%S')
        success, response = self.run_test(
            "Customer Register",
            "POST",
            "auth/register",
            200,
            data={
                "email": f"testcustomer_{timestamp}@test.com",
                "password": "TestPass123!",
                "role": "customer",
                "company_id": self.test_company_id
            }
        )
        if success and 'token' in response:
            self.customer_token = response['token']
            return True
        return False

    def test_customer_card(self):
        """Test getting customer card data"""
        if not self.customer_token:
            return False
        
        success, response = self.run_test(
            "Get Customer Card",
            "GET",
            "customer/card",
            200,
            headers={
                'Authorization': f'Bearer {self.customer_token}',
                'Content-Type': 'application/json'
            }
        )
        return success

    def test_customer_visits(self):
        """Test getting customer visits"""
        if not self.customer_token:
            return False
        
        success, response = self.run_test(
            "Get Customer Visits",
            "GET",
            "customer/visits",
            200,
            headers={
                'Authorization': f'Bearer {self.customer_token}',
                'Content-Type': 'application/json'
            }
        )
        return success

    def test_customer_rewards(self):
        """Test getting customer rewards"""
        if not self.customer_token:
            return False
        
        success, response = self.run_test(
            "Get Customer Rewards",
            "GET",
            "customer/rewards",
            200,
            headers={
                'Authorization': f'Bearer {self.customer_token}',
                'Content-Type': 'application/json'
            }
        )
        return success

    # Loyalty Logic Test
    def test_loyalty_workflow(self):
        """Test complete loyalty workflow with multiple visits and reward generation"""
        if not self.company_token or not self.test_customer_id:
            print("❌ Cannot test loyalty workflow - missing company token or customer")
            return False
        
        print(f"\n🔍 Testing Complete Loyalty Workflow...")
        
        # Record 6 visits to trigger reward (assuming visits_required = 6)
        for i in range(6):
            success, response = self.run_test(
                f"Record Visit {i+1}",
                "POST",
                "visits",
                200,
                data={
                    "customer_id": self.test_customer_id,
                    "notes": f"Visit {i+1} for loyalty test"
                },
                headers={
                    'Authorization': f'Bearer {self.company_token}',
                    'Content-Type': 'application/json'
                }
            )
            if not success:
                print(f"❌ Failed to record visit {i+1}")
                return False
        
        # Check if customer has earned rewards
        success, response = self.run_test(
            "Check Customer After 6 Visits",
            "GET",
            f"customers/{self.test_customer_id}",
            200,
            headers={
                'Authorization': f'Bearer {self.company_token}',
                'Content-Type': 'application/json'
            }
        )
        
        if success:
            customer = response
            print(f"   Customer total visits: {customer.get('total_visits', 0)}")
            print(f"   Customer current visits: {customer.get('current_visits', 0)}")  
            print(f"   Customer total rewards: {customer.get('total_rewards', 0)}")
            
            # Check if reward was generated
            success, rewards_response = self.run_test(
                "Get Customer Rewards After Visits",
                "GET",
                "rewards",
                200,
                headers={
                    'Authorization': f'Bearer {self.company_token}',
                    'Content-Type': 'application/json'
                }
            )
            
            if success and len(rewards_response) > 0:
                print(f"   ✅ Reward generated successfully!")
                return True
            else:
                print(f"   ⚠️  No rewards found - may indicate issue with loyalty logic")
                
        return success

def main():
    # Setup
    tester = LoyaltyPlatformTester()
    print(f"🚀 Starting Loyalty Platform API Tests")
    print(f"📍 Testing against: {tester.base_url}")
    
    try:
        # Phase 1: Platform Admin Tests
        print(f"\n" + "="*50)
        print(f"PHASE 1: PLATFORM ADMIN TESTS")
        print(f"="*50)
        
        if not tester.test_platform_admin_login():
            print("❌ Platform admin login failed, stopping tests")
            return 1
            
        tester.test_auth_me()
        
        if not tester.test_create_company():
            print("❌ Company creation failed, stopping tests")
            return 1
            
        tester.test_get_companies()
        tester.test_platform_stats()
        
        # Phase 2: Company Admin Tests  
        print(f"\n" + "="*50)
        print(f"PHASE 2: COMPANY ADMIN TESTS")
        print(f"="*50)
        
        if not tester.test_company_admin_register():
            print("❌ Company admin registration failed, stopping tests")
            return 1
            
        if not tester.test_create_customer():
            print("❌ Customer creation failed, stopping tests")
            return 1
            
        tester.test_get_customers()
        tester.test_record_visit()
        tester.test_get_visits()
        tester.test_company_stats()
        
        # Phase 3: Customer Tests
        print(f"\n" + "="*50)
        print(f"PHASE 3: CUSTOMER TESTS")
        print(f"="*50)
        
        if not tester.test_customer_register():
            print("❌ Customer registration failed, stopping tests")
            return 1
            
        tester.test_customer_card()
        tester.test_customer_visits()
        tester.test_customer_rewards()
        
        # Phase 4: Loyalty Logic Tests
        print(f"\n" + "="*50)
        print(f"PHASE 4: LOYALTY LOGIC TESTS")
        print(f"="*50)
        
        tester.test_loyalty_workflow()

        # Print results
        print(f"\n" + "="*50)
        print(f"TEST RESULTS")
        print(f"="*50)
        print(f"📊 Tests passed: {tester.tests_passed}/{tester.tests_run}")
        
        if tester.tests_passed == tester.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            failed = tester.tests_run - tester.tests_passed
            print(f"❌ {failed} tests failed")
            return 1
            
    except Exception as e:
        print(f"💥 Unexpected error: {str(e)}")
        return 1

if __name__ == "__main__":
    sys.exit(main())