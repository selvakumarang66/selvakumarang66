"""
Backend API Tests for Farm Money Tracker
Tests all endpoints: dashboard, categories, expenses, incomes, reports, insights
"""
import pytest
import requests
import os
from datetime import datetime
from pathlib import Path
from dotenv import load_dotenv

# Load frontend .env to get EXPO_PUBLIC_BACKEND_URL
frontend_env = Path(__file__).parent.parent.parent / 'frontend' / '.env'
if frontend_env.exists():
    load_dotenv(frontend_env)

BASE_URL = os.environ.get('EXPO_PUBLIC_BACKEND_URL', '').rstrip('/')
if not BASE_URL:
    raise ValueError("EXPO_PUBLIC_BACKEND_URL not found in environment")

class TestHealthAndMeta:
    """Test health check and metadata endpoints"""
    
    def test_api_root(self, api_client):
        response = api_client.get(f"{BASE_URL}/api/")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        print(f"✓ API root accessible: {data}")
    
    def test_get_categories(self, api_client):
        response = api_client.get(f"{BASE_URL}/api/categories")
        assert response.status_code == 200
        data = response.json()
        assert "expense_categories" in data
        assert "income_sources" in data
        assert "fixed_categories" in data
        assert "random_categories" in data
        assert len(data["expense_categories"]) == 13
        assert len(data["income_sources"]) == 5
        print(f"✓ Categories endpoint working: {len(data['expense_categories'])} expense categories, {len(data['income_sources'])} income sources")


class TestExpensesCRUD:
    """Test expense CRUD operations"""
    
    def test_create_expense_and_verify(self, api_client):
        create_payload = {
            "date": "2026-01-15",
            "category": "Tea and snacks",
            "amount": 500,
            "expense_type": "random",
            "notes": "TEST_expense for testing"
        }
        create_response = api_client.post(f"{BASE_URL}/api/expenses", json=create_payload)
        assert create_response.status_code == 200
        
        created_expense = create_response.json()
        assert created_expense["category"] == create_payload["category"]
        assert created_expense["amount"] == create_payload["amount"]
        assert created_expense["expense_type"] == create_payload["expense_type"]
        assert "id" in created_expense
        expense_id = created_expense["id"]
        print(f"✓ Expense created: {created_expense['category']} - ₹{created_expense['amount']}")
        
        # Verify persistence by getting all expenses
        get_response = api_client.get(f"{BASE_URL}/api/expenses")
        assert get_response.status_code == 200
        expenses = get_response.json()
        assert isinstance(expenses, list)
        found = any(e["id"] == expense_id for e in expenses)
        assert found, "Created expense not found in GET /api/expenses"
        print(f"✓ Expense persisted and retrieved successfully")
        
        # Cleanup
        delete_response = api_client.delete(f"{BASE_URL}/api/expenses/{expense_id}")
        assert delete_response.status_code == 200
        print(f"✓ Test expense cleaned up")
    
    def test_get_expenses(self, api_client):
        response = api_client.get(f"{BASE_URL}/api/expenses")
        assert response.status_code == 200
        expenses = response.json()
        assert isinstance(expenses, list)
        print(f"✓ GET /api/expenses returned {len(expenses)} expenses")
        
        if len(expenses) > 0:
            expense = expenses[0]
            assert "id" in expense
            assert "category" in expense
            assert "amount" in expense
            assert "expense_type" in expense
            assert "date" in expense
            print(f"✓ Expense structure validated: {expense['category']} - ₹{expense['amount']}")
    
    def test_delete_expense(self, api_client):
        # Create expense to delete
        create_payload = {
            "date": "2026-01-15",
            "category": "Others",
            "amount": 100,
            "expense_type": "random",
            "notes": "TEST_to_delete"
        }
        create_response = api_client.post(f"{BASE_URL}/api/expenses", json=create_payload)
        assert create_response.status_code == 200
        expense_id = create_response.json()["id"]
        
        # Delete it
        delete_response = api_client.delete(f"{BASE_URL}/api/expenses/{expense_id}")
        assert delete_response.status_code == 200
        assert "message" in delete_response.json()
        print(f"✓ Expense deleted successfully")
        
        # Verify it's gone
        get_response = api_client.get(f"{BASE_URL}/api/expenses")
        expenses = get_response.json()
        found = any(e["id"] == expense_id for e in expenses)
        assert not found, "Deleted expense still exists"
        print(f"✓ Verified expense was deleted from database")
    
    def test_delete_nonexistent_expense(self, api_client):
        response = api_client.delete(f"{BASE_URL}/api/expenses/nonexistent-id-12345")
        assert response.status_code == 404
        print(f"✓ DELETE nonexistent expense returns 404")


class TestIncomesCRUD:
    """Test income CRUD operations"""
    
    def test_create_income_and_verify(self, api_client):
        create_payload = {
            "date": "2026-01-15",
            "source": "Sale of agricultural products",
            "amount": 10000,
            "notes": "TEST_income for testing"
        }
        create_response = api_client.post(f"{BASE_URL}/api/incomes", json=create_payload)
        assert create_response.status_code == 200
        
        created_income = create_response.json()
        assert created_income["source"] == create_payload["source"]
        assert created_income["amount"] == create_payload["amount"]
        assert "id" in created_income
        income_id = created_income["id"]
        print(f"✓ Income created: {created_income['source']} - ₹{created_income['amount']}")
        
        # Verify persistence
        get_response = api_client.get(f"{BASE_URL}/api/incomes")
        assert get_response.status_code == 200
        incomes = get_response.json()
        assert isinstance(incomes, list)
        found = any(i["id"] == income_id for i in incomes)
        assert found, "Created income not found in GET /api/incomes"
        print(f"✓ Income persisted and retrieved successfully")
        
        # Cleanup
        delete_response = api_client.delete(f"{BASE_URL}/api/incomes/{income_id}")
        assert delete_response.status_code == 200
        print(f"✓ Test income cleaned up")
    
    def test_get_incomes(self, api_client):
        response = api_client.get(f"{BASE_URL}/api/incomes")
        assert response.status_code == 200
        incomes = response.json()
        assert isinstance(incomes, list)
        print(f"✓ GET /api/incomes returned {len(incomes)} incomes")
        
        if len(incomes) > 0:
            income = incomes[0]
            assert "id" in income
            assert "source" in income
            assert "amount" in income
            assert "date" in income
            print(f"✓ Income structure validated: {income['source']} - ₹{income['amount']}")
    
    def test_delete_income(self, api_client):
        # Create income to delete
        create_payload = {
            "date": "2026-01-15",
            "source": "Others",
            "amount": 5000,
            "notes": "TEST_to_delete"
        }
        create_response = api_client.post(f"{BASE_URL}/api/incomes", json=create_payload)
        assert create_response.status_code == 200
        income_id = create_response.json()["id"]
        
        # Delete it
        delete_response = api_client.delete(f"{BASE_URL}/api/incomes/{income_id}")
        assert delete_response.status_code == 200
        assert "message" in delete_response.json()
        print(f"✓ Income deleted successfully")
        
        # Verify it's gone
        get_response = api_client.get(f"{BASE_URL}/api/incomes")
        incomes = get_response.json()
        found = any(i["id"] == income_id for i in incomes)
        assert not found, "Deleted income still exists"
        print(f"✓ Verified income was deleted from database")
    
    def test_delete_nonexistent_income(self, api_client):
        response = api_client.delete(f"{BASE_URL}/api/incomes/nonexistent-id-12345")
        assert response.status_code == 404
        print(f"✓ DELETE nonexistent income returns 404")


class TestDashboard:
    """Test dashboard endpoint"""
    
    def test_get_dashboard(self, api_client):
        response = api_client.get(f"{BASE_URL}/api/dashboard")
        assert response.status_code == 200
        data = response.json()
        
        # Validate all required fields
        required_fields = [
            "total_income", "total_expense", "net_balance",
            "weekly_fixed", "weekly_random",
            "monthly_fixed", "monthly_random",
            "savings_10", "savings_20", "savings_30"
        ]
        for field in required_fields:
            assert field in data, f"Missing field: {field}"
            assert isinstance(data[field], (int, float)), f"{field} should be numeric"
        
        # Validate calculations
        assert data["net_balance"] == data["total_income"] - data["total_expense"]
        print(f"✓ Dashboard data validated:")
        print(f"  Total Income: ₹{data['total_income']}")
        print(f"  Total Expense: ₹{data['total_expense']}")
        print(f"  Net Balance: ₹{data['net_balance']}")
        print(f"  Weekly Fixed: ₹{data['weekly_fixed']}, Random: ₹{data['weekly_random']}")
        print(f"  Monthly Fixed: ₹{data['monthly_fixed']}, Random: ₹{data['monthly_random']}")
        print(f"  Savings potential: 10%=₹{data['savings_10']}, 20%=₹{data['savings_20']}, 30%=₹{data['savings_30']}")


class TestReports:
    """Test reports endpoint"""
    
    def test_get_reports(self, api_client):
        response = api_client.get(f"{BASE_URL}/api/reports")
        assert response.status_code == 200
        data = response.json()
        
        # Validate structure
        required_fields = [
            "weekly_by_category", "monthly_by_category", "all_by_category",
            "total_fixed", "total_random",
            "total_income", "total_expense",
            "monthly_income_by_source"
        ]
        for field in required_fields:
            assert field in data, f"Missing field: {field}"
        
        # Validate types
        assert isinstance(data["weekly_by_category"], dict)
        assert isinstance(data["monthly_by_category"], dict)
        assert isinstance(data["all_by_category"], dict)
        assert isinstance(data["monthly_income_by_source"], dict)
        assert isinstance(data["total_fixed"], (int, float))
        assert isinstance(data["total_random"], (int, float))
        
        print(f"✓ Reports data validated:")
        print(f"  Total Fixed: ₹{data['total_fixed']}, Total Random: ₹{data['total_random']}")
        print(f"  Total Income: ₹{data['total_income']}, Total Expense: ₹{data['total_expense']}")
        print(f"  Weekly categories: {len(data['weekly_by_category'])}")
        print(f"  Monthly categories: {len(data['monthly_by_category'])}")
        print(f"  All-time categories: {len(data['all_by_category'])}")
        print(f"  Monthly income sources: {len(data['monthly_income_by_source'])}")


class TestInsights:
    """Test insights endpoint"""
    
    def test_get_insights(self, api_client):
        response = api_client.get(f"{BASE_URL}/api/insights")
        assert response.status_code == 200
        data = response.json()
        
        # Validate structure
        required_fields = [
            "top_category", "category_breakdown", "warnings",
            "total_random", "savings_10", "savings_20", "savings_30", "tips"
        ]
        for field in required_fields:
            assert field in data, f"Missing field: {field}"
        
        # Validate types
        assert isinstance(data["category_breakdown"], list)
        assert isinstance(data["warnings"], list)
        assert isinstance(data["tips"], list)
        assert isinstance(data["total_random"], (int, float))
        
        # Validate category breakdown structure
        if len(data["category_breakdown"]) > 0:
            item = data["category_breakdown"][0]
            assert "category" in item
            assert "amount" in item
            assert "percentage" in item
        
        # Validate warnings structure
        if len(data["warnings"]) > 0:
            warning = data["warnings"][0]
            assert "category" in warning
            assert "amount" in warning
            assert "percentage" in warning
            assert "message" in warning
        
        print(f"✓ Insights data validated:")
        if data["top_category"]:
            print(f"  Top category: {data['top_category']['name']} - ₹{data['top_category']['amount']}")
        print(f"  Category breakdown: {len(data['category_breakdown'])} categories")
        print(f"  Warnings: {len(data['warnings'])} waste alerts")
        print(f"  Tips: {len(data['tips'])} money-saving tips")
        print(f"  Total random expenses: ₹{data['total_random']}")


@pytest.fixture
def api_client():
    """Shared requests session"""
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session
