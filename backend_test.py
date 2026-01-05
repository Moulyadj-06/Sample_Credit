#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime

class CreditRiskAPITester:
    def __init__(self, base_url="https://upi-credit-analysis.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, response_data=None, error=None):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
        
        result = {
            "test_name": name,
            "success": success,
            "timestamp": datetime.now().isoformat(),
            "response_data": response_data,
            "error": str(error) if error else None
        }
        self.test_results.append(result)
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} - {name}")
        if error:
            print(f"    Error: {error}")
        if response_data and isinstance(response_data, dict):
            print(f"    Response keys: {list(response_data.keys())}")

    def run_test(self, name, method, endpoint, expected_status=200, data=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)
            else:
                raise ValueError(f"Unsupported method: {method}")

            success = response.status_code == expected_status
            response_data = None
            
            try:
                response_data = response.json()
            except:
                response_data = {"raw_response": response.text[:200]}
            
            if not success:
                error = f"Expected status {expected_status}, got {response.status_code}. Response: {response.text[:200]}"
                self.log_test(name, False, response_data, error)
                return False, response_data
            
            self.log_test(name, True, response_data)
            return True, response_data

        except Exception as e:
            self.log_test(name, False, None, e)
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API Endpoint", "GET", "")

    def test_data_generation(self):
        """Test data generation endpoint"""
        data = {
            "num_users": 50,
            "transactions_per_user": 30
        }
        return self.run_test("Data Generation", "POST", "data/generate", 200, data)

    def test_analytics_overview(self):
        """Test analytics overview endpoint"""
        return self.run_test("Analytics Overview", "GET", "analytics/overview")

    def test_risk_segmentation(self):
        """Test risk segmentation endpoint"""
        return self.run_test("Risk Segmentation", "GET", "analytics/risk-segmentation")

    def test_fraud_detection(self):
        """Test fraud detection endpoint"""
        return self.run_test("Fraud Detection", "GET", "analytics/fraud-detection")

    def test_credit_recommendations(self):
        """Test credit recommendations endpoint"""
        return self.run_test("Credit Recommendations", "GET", "analytics/credit-recommendations")

    def test_transaction_patterns(self):
        """Test transaction patterns endpoint"""
        return self.run_test("Transaction Patterns", "GET", "analytics/transaction-patterns")

    def test_model_performance(self):
        """Test ML model performance endpoint"""
        return self.run_test("Model Performance", "GET", "ml/model-performance")

    def test_csv_export(self):
        """Test CSV export endpoint"""
        return self.run_test("CSV Export", "GET", "export/csv")

    def run_all_tests(self):
        """Run all API tests in sequence"""
        print("🚀 Starting Credit Risk API Tests...")
        print(f"Testing against: {self.base_url}")
        print("=" * 60)

        # Test 1: Root endpoint
        self.test_root_endpoint()

        # Test 2: Generate data first (required for other tests)
        print("\n📊 Generating test data...")
        success, data = self.test_data_generation()
        if success:
            print(f"    Generated {data.get('users_created', 0)} users and {data.get('transactions_created', 0)} transactions")
        else:
            print("    ⚠️  Data generation failed - other tests may not work properly")

        # Test 3: Analytics endpoints
        print("\n📈 Testing Analytics Endpoints...")
        self.test_analytics_overview()
        self.test_risk_segmentation()
        self.test_fraud_detection()
        self.test_credit_recommendations()
        self.test_transaction_patterns()

        # Test 4: ML endpoints
        print("\n🤖 Testing ML Endpoints...")
        self.test_model_performance()

        # Test 5: Export endpoints
        print("\n📄 Testing Export Endpoints...")
        self.test_csv_export()

        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return True
        else:
            print(f"❌ {self.tests_run - self.tests_passed} tests failed")
            return False

    def get_test_results(self):
        """Return detailed test results"""
        return {
            "summary": {
                "total_tests": self.tests_run,
                "passed_tests": self.tests_passed,
                "failed_tests": self.tests_run - self.tests_passed,
                "success_rate": (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
            },
            "detailed_results": self.test_results
        }

def main():
    """Main test execution"""
    tester = CreditRiskAPITester()
    
    try:
        success = tester.run_all_tests()
        
        # Save detailed results
        results = tester.get_test_results()
        with open('/app/backend_test_results.json', 'w') as f:
            json.dump(results, f, indent=2)
        
        print(f"\n📝 Detailed results saved to: /app/backend_test_results.json")
        
        return 0 if success else 1
        
    except KeyboardInterrupt:
        print("\n⏹️  Tests interrupted by user")
        return 1
    except Exception as e:
        print(f"\n💥 Unexpected error: {e}")
        return 1

if __name__ == "__main__":
    sys.exit(main())