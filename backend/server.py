from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ── Models ──

EXPENSE_CATEGORIES = [
    "Salary for Murthy",
    "Salary for Military",
    "Labour for weeding",
    "Labour for ploughing",
    "Labour for lining",
    "Labour for maintenance of pipes, motor, etc.",
    "EB bill",
    "Fertilisers",
    "Labour for spray",
    "Tea and snacks",
    "Petrol for vehicle",
    "Diesel for machineries",
    "Others",
]

INCOME_SOURCES = [
    "Investment from Jayanthi Selvakumaran",
    "Sale of agricultural products",
    "Lease for arecanut trees",
    "Lease for coconut trees",
    "Others",
]

FIXED_CATEGORIES = [
    "Salary for Murthy",
    "Salary for Military",
    "EB bill",
    "Labour for maintenance of pipes, motor, etc.",
    "Labour for weeding",
    "Labour for ploughing",
    "Labour for lining",
    "Labour for spray",
]

RANDOM_CATEGORIES = [
    "Tea and snacks",
    "Petrol for vehicle",
    "Diesel for machineries",
    "Fertilisers",
    "Others",
]


class ExpenseCreate(BaseModel):
    date: str
    category: str
    amount: float
    expense_type: str = "fixed"  # fixed or random
    notes: str = ""


class Expense(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    date: str
    category: str
    amount: float
    expense_type: str = "fixed"
    notes: str = ""
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class IncomeCreate(BaseModel):
    date: str
    source: str
    amount: float
    notes: str = ""


class Income(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    date: str
    source: str
    amount: float
    notes: str = ""
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


# ── Expense endpoints ──

@api_router.post("/expenses", response_model=Expense)
async def create_expense(data: ExpenseCreate):
    expense = Expense(**data.dict())
    doc = expense.dict()
    await db.expenses.insert_one(doc)
    return expense


@api_router.get("/expenses", response_model=List[Expense])
async def get_expenses():
    items = await db.expenses.find({}, {"_id": 0}).sort("date", -1).to_list(5000)
    return items


@api_router.delete("/expenses/{expense_id}")
async def delete_expense(expense_id: str):
    result = await db.expenses.delete_one({"id": expense_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Expense not found")
    return {"message": "Deleted"}


# ── Income endpoints ──

@api_router.post("/incomes", response_model=Income)
async def create_income(data: IncomeCreate):
    income = Income(**data.dict())
    doc = income.dict()
    await db.incomes.insert_one(doc)
    return income


@api_router.get("/incomes", response_model=List[Income])
async def get_incomes():
    items = await db.incomes.find({}, {"_id": 0}).sort("date", -1).to_list(5000)
    return items


@api_router.delete("/incomes/{income_id}")
async def delete_income(income_id: str):
    result = await db.incomes.delete_one({"id": income_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Income not found")
    return {"message": "Deleted"}


# ── Dashboard ──

@api_router.get("/dashboard")
async def get_dashboard():
    expenses = await db.expenses.find({}, {"_id": 0}).to_list(5000)
    incomes = await db.incomes.find({}, {"_id": 0}).to_list(5000)

    total_income = sum(i["amount"] for i in incomes)
    total_expense = sum(e["amount"] for e in expenses)
    net_balance = total_income - total_expense

    now = datetime.now(timezone.utc)
    week_start = (now - timedelta(days=now.weekday())).strftime("%Y-%m-%d")
    month_start = now.strftime("%Y-%m-01")

    weekly_fixed = sum(e["amount"] for e in expenses if e["date"] >= week_start and e["expense_type"] == "fixed")
    weekly_random = sum(e["amount"] for e in expenses if e["date"] >= week_start and e["expense_type"] == "random")
    monthly_fixed = sum(e["amount"] for e in expenses if e["date"] >= month_start and e["expense_type"] == "fixed")
    monthly_random = sum(e["amount"] for e in expenses if e["date"] >= month_start and e["expense_type"] == "random")

    total_random = sum(e["amount"] for e in expenses if e["expense_type"] == "random")
    savings_10 = round(total_random * 0.10, 2)
    savings_20 = round(total_random * 0.20, 2)
    savings_30 = round(total_random * 0.30, 2)

    return {
        "total_income": total_income,
        "total_expense": total_expense,
        "net_balance": net_balance,
        "weekly_fixed": weekly_fixed,
        "weekly_random": weekly_random,
        "monthly_fixed": monthly_fixed,
        "monthly_random": monthly_random,
        "savings_10": savings_10,
        "savings_20": savings_20,
        "savings_30": savings_30,
    }


# ── Reports ──

@api_router.get("/reports")
async def get_reports():
    expenses = await db.expenses.find({}, {"_id": 0}).to_list(5000)
    incomes = await db.incomes.find({}, {"_id": 0}).to_list(5000)

    now = datetime.now(timezone.utc)
    week_start = (now - timedelta(days=now.weekday())).strftime("%Y-%m-%d")
    month_start = now.strftime("%Y-%m-01")

    # Weekly expense by category
    weekly_by_category = {}
    monthly_by_category = {}
    all_by_category = {}

    for e in expenses:
        cat = e["category"]
        amt = e["amount"]
        all_by_category[cat] = all_by_category.get(cat, 0) + amt
        if e["date"] >= week_start:
            weekly_by_category[cat] = weekly_by_category.get(cat, 0) + amt
        if e["date"] >= month_start:
            monthly_by_category[cat] = monthly_by_category.get(cat, 0) + amt

    total_fixed = sum(e["amount"] for e in expenses if e["expense_type"] == "fixed")
    total_random = sum(e["amount"] for e in expenses if e["expense_type"] == "random")
    total_income = sum(i["amount"] for i in incomes)
    total_expense = sum(e["amount"] for e in expenses)

    # Monthly income by source
    monthly_income_by_source = {}
    for i in incomes:
        if i["date"] >= month_start:
            src = i["source"]
            monthly_income_by_source[src] = monthly_income_by_source.get(src, 0) + i["amount"]

    return {
        "weekly_by_category": weekly_by_category,
        "monthly_by_category": monthly_by_category,
        "all_by_category": all_by_category,
        "total_fixed": total_fixed,
        "total_random": total_random,
        "total_income": total_income,
        "total_expense": total_expense,
        "monthly_income_by_source": monthly_income_by_source,
    }


# ── Insights ──

@api_router.get("/insights")
async def get_insights():
    expenses = await db.expenses.find({}, {"_id": 0}).to_list(5000)

    by_category = {}
    for e in expenses:
        cat = e["category"]
        by_category[cat] = by_category.get(cat, 0) + e["amount"]

    total = sum(by_category.values()) if by_category else 0
    sorted_cats = sorted(by_category.items(), key=lambda x: x[1], reverse=True)

    warnings = []
    waste_categories = ["Tea and snacks", "Petrol for vehicle", "Diesel for machineries", "Others"]
    for cat, amt in sorted_cats:
        if total > 0:
            pct = (amt / total) * 100
            if cat in waste_categories and pct > 10:
                warnings.append({
                    "category": cat,
                    "amount": amt,
                    "percentage": round(pct, 1),
                    "message": f"Money waste may be happening here. {cat} is {round(pct, 1)}% of total expenses."
                })

    top_category = sorted_cats[0] if sorted_cats else None
    total_random = sum(e["amount"] for e in expenses if e["expense_type"] == "random")

    tips = [
        "Reduce unnecessary labour by planning work schedules ahead.",
        "Track fuel usage carefully to avoid excess petrol and diesel costs.",
        "Avoid repeated small expenses like tea and snacks daily.",
        "Buy fertilisers in bulk during off-season for better rates.",
        "Consolidate maintenance tasks to reduce labour frequency.",
    ]

    return {
        "top_category": {"name": top_category[0], "amount": top_category[1]} if top_category else None,
        "category_breakdown": [{"category": c, "amount": a, "percentage": round((a / total) * 100, 1) if total > 0 else 0} for c, a in sorted_cats],
        "warnings": warnings,
        "total_random": total_random,
        "savings_10": round(total_random * 0.10, 2),
        "savings_20": round(total_random * 0.20, 2),
        "savings_30": round(total_random * 0.30, 2),
        "tips": tips,
    }


# ── Meta ──

@api_router.get("/categories")
async def get_categories():
    return {
        "expense_categories": EXPENSE_CATEGORIES,
        "income_sources": INCOME_SOURCES,
        "fixed_categories": FIXED_CATEGORIES,
        "random_categories": RANDOM_CATEGORIES,
    }


@api_router.get("/")
async def root():
    return {"message": "Jayanthi Farm Manager API"}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
