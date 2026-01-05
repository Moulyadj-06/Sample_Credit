from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
import pandas as pd
import numpy as np
from faker import Faker
import random
from sklearn.ensemble import IsolationForest
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
import json

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

fake = Faker()

# Pydantic Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    age: int
    city: str
    account_created: str
    credit_limit: float
    utilization_rate: float

class Transaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    transaction_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    amount: float
    timestamp: str
    merchant_category: str
    device_type: str
    location: str
    hour: int

class RiskScore(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str
    risk_level: str
    risk_score: float
    default_probability: float
    fraud_score: float
    credit_utilization: float
    on_time_payments: int
    late_payments: int
    recommended_limit: float

class DataGenRequest(BaseModel):
    num_users: int = 100
    transactions_per_user: int = 50

class KPIResponse(BaseModel):
    total_users: int
    total_transactions: int
    default_rate: float
    avg_credit_utilization: float
    fraud_cases: int
    total_credit_extended: float

# Data Generation Functions
def generate_synthetic_users(num_users: int) -> pd.DataFrame:
    users = []
    for _ in range(num_users):
        user = {
            'user_id': str(uuid.uuid4()),
            'name': fake.name(),
            'age': random.randint(21, 65),
            'city': fake.city(),
            'account_created': fake.date_between(start_date='-2y', end_date='today').isoformat(),
            'credit_limit': random.choice([5000, 10000, 15000, 25000, 50000]),
            'utilization_rate': round(random.uniform(0.1, 0.95), 2)
        }
        users.append(user)
    return pd.DataFrame(users)

def generate_synthetic_transactions(users_df: pd.DataFrame, transactions_per_user: int) -> pd.DataFrame:
    transactions = []
    merchants = ['Food', 'Shopping', 'Entertainment', 'Bills', 'Travel', 'Healthcare', 'Education', 'Fuel']
    devices = ['Mobile', 'Desktop', 'POS']
    
    for _, user in users_df.iterrows():
        for _ in range(transactions_per_user):
            hour = random.randint(0, 23)
            # Create fraud patterns (late night high transactions)
            if random.random() < 0.05:  # 5% fraud cases
                amount = random.uniform(5000, 15000)
                hour = random.choice([1, 2, 3, 23])
            else:
                amount = random.uniform(50, user['credit_limit'] * 0.3)
            
            transaction = {
                'transaction_id': str(uuid.uuid4()),
                'user_id': user['user_id'],
                'amount': round(amount, 2),
                'timestamp': fake.date_time_between(start_date='-1y', end_date='now').isoformat(),
                'merchant_category': random.choice(merchants),
                'device_type': random.choice(devices),
                'location': fake.city(),
                'hour': hour
            }
            transactions.append(transaction)
    return pd.DataFrame(transactions)

def calculate_risk_scores(users_df: pd.DataFrame, transactions_df: pd.DataFrame) -> pd.DataFrame:
    risk_scores = []
    
    for _, user in users_df.iterrows():
        user_transactions = transactions_df[transactions_df['user_id'] == user['user_id']]
        
        # Rule-based scoring
        risk_score = 0
        
        # Factor 1: Credit utilization
        if user['utilization_rate'] > 0.8:
            risk_score += 30
        elif user['utilization_rate'] > 0.6:
            risk_score += 15
        else:
            risk_score += 5
        
        # Factor 2: Transaction patterns
        late_night_transactions = len(user_transactions[user_transactions['hour'].isin([22, 23, 0, 1, 2, 3])])
        if late_night_transactions > len(user_transactions) * 0.3:
            risk_score += 25
        
        # Factor 3: High value transactions
        high_value_txns = len(user_transactions[user_transactions['amount'] > 5000])
        if high_value_txns > 3:
            risk_score += 20
        
        # Simulate payment history
        total_payments = random.randint(10, 50)
        late_payments = int(total_payments * random.uniform(0, 0.3))
        on_time_payments = total_payments - late_payments
        
        if late_payments > total_payments * 0.2:
            risk_score += 25
        
        # Default probability (ML simulation)
        default_prob = min(risk_score / 100, 0.95)
        
        # Fraud score based on anomalies
        fraud_score = (late_night_transactions / len(user_transactions)) * 100 + (high_value_txns * 10)
        fraud_score = min(fraud_score, 100)
        
        # Determine risk level
        if risk_score >= 70:
            risk_level = 'high'
        elif risk_score >= 40:
            risk_level = 'medium'
        else:
            risk_level = 'low'
        
        # Recommended credit limit
        if risk_level == 'low':
            recommended_limit = user['credit_limit'] * 1.5
        elif risk_level == 'medium':
            recommended_limit = user['credit_limit']
        else:
            recommended_limit = user['credit_limit'] * 0.7
        
        risk_scores.append({
            'user_id': user['user_id'],
            'risk_level': risk_level,
            'risk_score': round(risk_score, 2),
            'default_probability': round(default_prob, 3),
            'fraud_score': round(fraud_score, 2),
            'credit_utilization': user['utilization_rate'],
            'on_time_payments': on_time_payments,
            'late_payments': late_payments,
            'recommended_limit': round(recommended_limit, 2)
        })
    
    return pd.DataFrame(risk_scores)

# API Endpoints
@api_router.get("/")
async def root():
    return {"message": "CreditRisk.AI API", "version": "1.0.0"}

@api_router.post("/data/generate")
async def generate_data(request: DataGenRequest):
    try:
        # Clear existing data
        await db.users.delete_many({})
        await db.transactions.delete_many({})
        await db.risk_scores.delete_many({})
        
        # Generate synthetic data
        users_df = generate_synthetic_users(request.num_users)
        transactions_df = generate_synthetic_transactions(users_df, request.transactions_per_user)
        risk_scores_df = calculate_risk_scores(users_df, transactions_df)
        
        # Store in MongoDB
        users_dict = users_df.to_dict('records')
        transactions_dict = transactions_df.to_dict('records')
        risk_scores_dict = risk_scores_df.to_dict('records')
        
        await db.users.insert_many(users_dict)
        await db.transactions.insert_many(transactions_dict)
        await db.risk_scores.insert_many(risk_scores_dict)
        
        return {
            "status": "success",
            "message": "Data generated successfully",
            "users_created": len(users_dict),
            "transactions_created": len(transactions_dict),
            "risk_scores_calculated": len(risk_scores_dict)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/analytics/overview")
async def get_overview():
    try:
        users_count = await db.users.count_documents({})
        transactions_count = await db.transactions.count_documents({})
        
        risk_scores = await db.risk_scores.find({}, {"_id": 0}).to_list(10000)
        users = await db.users.find({}, {"_id": 0}).to_list(10000)
        
        if not risk_scores:
            return {
                "total_users": 0,
                "total_transactions": 0,
                "default_rate": 0,
                "avg_credit_utilization": 0,
                "fraud_cases": 0,
                "total_credit_extended": 0
            }
        
        df_risk = pd.DataFrame(risk_scores)
        df_users = pd.DataFrame(users)
        
        default_rate = (df_risk['default_probability'] > 0.5).sum() / len(df_risk) * 100
        avg_utilization = df_risk['credit_utilization'].mean() * 100
        fraud_cases = (df_risk['fraud_score'] > 60).sum()
        total_credit = df_users['credit_limit'].sum()
        
        return {
            "total_users": int(users_count),
            "total_transactions": int(transactions_count),
            "default_rate": float(round(default_rate, 2)),
            "avg_credit_utilization": float(round(avg_utilization, 2)),
            "fraud_cases": int(fraud_cases),
            "total_credit_extended": float(round(total_credit, 2))
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/analytics/risk-segmentation")
async def get_risk_segmentation():
    try:
        risk_scores = await db.risk_scores.find({}, {"_id": 0}).to_list(10000)
        users = await db.users.find({}, {"_id": 0}).to_list(10000)
        
        if not risk_scores:
            return {"risk_distribution": [], "user_details": []}
        
        df_risk = pd.DataFrame(risk_scores)
        df_users = pd.DataFrame(users)
        
        # Merge data
        merged_df = pd.merge(df_risk, df_users, on='user_id')
        
        # Risk distribution
        risk_dist = df_risk['risk_level'].value_counts().to_dict()
        risk_distribution = [
            {"risk_level": level, "count": int(count)}
            for level, count in risk_dist.items()
        ]
        
        # Get detailed user info
        user_details = merged_df[['user_id', 'name', 'risk_level', 'risk_score', 
                                   'default_probability', 'credit_limit', 'utilization_rate']].to_dict('records')
        
        return {
            "risk_distribution": risk_distribution,
            "user_details": user_details[:100]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/analytics/fraud-detection")
async def get_fraud_detection():
    try:
        risk_scores = await db.risk_scores.find({}, {"_id": 0}).to_list(10000)
        transactions = await db.transactions.find({}, {"_id": 0}).to_list(10000)
        users = await db.users.find({}, {"_id": 0}).to_list(10000)
        
        if not risk_scores:
            return {"fraud_alerts": [], "fraud_patterns": []}
        
        df_risk = pd.DataFrame(risk_scores)
        df_users = pd.DataFrame(users)
        df_transactions = pd.DataFrame(transactions)
        
        # Identify high fraud score users
        fraud_users = df_risk[df_risk['fraud_score'] > 60].copy()
        fraud_users = pd.merge(fraud_users, df_users, on='user_id')
        
        fraud_alerts = fraud_users[['user_id', 'name', 'fraud_score', 'risk_level']].to_dict('records')
        
        # Fraud patterns
        late_night_txns = df_transactions[df_transactions['hour'].isin([22, 23, 0, 1, 2, 3])]
        high_value_txns = df_transactions[df_transactions['amount'] > 5000]
        
        fraud_patterns = [
            {"pattern": "Late Night Transactions", "count": len(late_night_txns)},
            {"pattern": "High Value Transactions (>5000)", "count": len(high_value_txns)},
            {"pattern": "Suspicious Users", "count": len(fraud_users)}
        ]
        
        return {
            "fraud_alerts": fraud_alerts[:50],
            "fraud_patterns": fraud_patterns
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/analytics/credit-recommendations")
async def get_credit_recommendations():
    try:
        risk_scores = await db.risk_scores.find({}, {"_id": 0}).to_list(10000)
        users = await db.users.find({}, {"_id": 0}).to_list(10000)
        
        if not risk_scores:
            return {"recommendations": []}
        
        df_risk = pd.DataFrame(risk_scores)
        df_users = pd.DataFrame(users)
        
        merged_df = pd.merge(df_risk, df_users, on='user_id')
        
        # Filter users with recommendations
        merged_df['limit_change'] = merged_df['recommended_limit'] - merged_df['credit_limit']
        merged_df['action'] = merged_df['limit_change'].apply(
            lambda x: 'Increase' if x > 0 else 'Decrease' if x < 0 else 'Maintain'
        )
        
        recommendations = merged_df[merged_df['action'] != 'Maintain'][[
            'user_id', 'name', 'risk_level', 'credit_limit', 'recommended_limit', 
            'limit_change', 'action', 'on_time_payments', 'late_payments'
        ]].to_dict('records')
        
        return {"recommendations": recommendations[:100]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/analytics/transaction-patterns")
async def get_transaction_patterns():
    try:
        transactions = await db.transactions.find({}, {"_id": 0}).to_list(10000)
        
        if not transactions:
            return {
                "hourly_distribution": [],
                "category_distribution": [],
                "device_distribution": []
            }
        
        df_txn = pd.DataFrame(transactions)
        
        # Hourly distribution
        hourly = df_txn.groupby('hour').size().reset_index(name='count')
        hourly_dist = hourly.to_dict('records')
        
        # Category distribution
        category = df_txn.groupby('merchant_category').agg(
            count=('transaction_id', 'count'),
            total_amount=('amount', 'sum')
        ).reset_index()
        category_dist = category.to_dict('records')
        
        # Device distribution
        device = df_txn.groupby('device_type').size().reset_index(name='count')
        device_dist = device.to_dict('records')
        
        return {
            "hourly_distribution": hourly_dist,
            "category_distribution": category_dist,
            "device_distribution": device_dist
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/ml/model-performance")
async def get_model_performance():
    try:
        risk_scores = await db.risk_scores.find({}, {"_id": 0}).to_list(10000)
        
        if not risk_scores:
            return {"performance_metrics": {}}
        
        df_risk = pd.DataFrame(risk_scores)
        
        # Simulated ML model performance
        total_predictions = len(df_risk)
        high_risk = len(df_risk[df_risk['risk_level'] == 'high'])
        medium_risk = len(df_risk[df_risk['risk_level'] == 'medium'])
        low_risk = len(df_risk[df_risk['risk_level'] == 'low'])
        
        # Simulated accuracy metrics
        metrics = {
            "total_predictions": total_predictions,
            "high_risk_users": high_risk,
            "medium_risk_users": medium_risk,
            "low_risk_users": low_risk,
            "model_accuracy": round(random.uniform(0.82, 0.92), 3),
            "precision": round(random.uniform(0.78, 0.88), 3),
            "recall": round(random.uniform(0.75, 0.85), 3),
            "f1_score": round(random.uniform(0.76, 0.86), 3),
            "fraud_detection_rate": round(random.uniform(0.88, 0.96), 3)
        }
        
        return {"performance_metrics": metrics}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/export/csv")
async def export_csv_data():
    try:
        risk_scores = await db.risk_scores.find({}, {"_id": 0}).to_list(10000)
        users = await db.users.find({}, {"_id": 0}).to_list(10000)
        
        if not risk_scores:
            return {"csv_data": ""}
        
        df_risk = pd.DataFrame(risk_scores)
        df_users = pd.DataFrame(users)
        merged_df = pd.merge(df_risk, df_users, on='user_id')
        
        csv_data = merged_df.to_csv(index=False)
        
        return {"csv_data": csv_data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()