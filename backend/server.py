from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Literal
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
from bson import ObjectId

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

security = HTTPBearer()

JWT_SECRET = os.environ.get('JWT_SECRET', 'loyalty-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'
JWT_EXPIRATION_HOURS = 720

class Company(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    subdomain: str
    logo_url: Optional[str] = None
    primary_color: str = "#0F172A"
    secondary_color: str = "#64748B"
    banner_url: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CompanyCreate(BaseModel):
    name: str
    subdomain: str
    logo_url: Optional[str] = None
    primary_color: str = "#0F172A"
    secondary_color: str = "#64748B"
    banner_url: Optional[str] = None

class LoyaltyRule(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    company_id: str
    visits_required: int = 6
    reward_type: Literal["free_service", "discount_percent", "discount_fixed"] = "free_service"
    reward_value: Optional[float] = None
    reset_after_reward: bool = True
    birthday_reward_enabled: bool = False
    birthday_reward_type: Optional[Literal["free_service", "discount_percent", "discount_fixed"]] = None
    birthday_reward_value: Optional[float] = None
    visits_expire_months: Optional[int] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class LoyaltyRuleCreate(BaseModel):
    visits_required: int = 6
    reward_type: Literal["free_service", "discount_percent", "discount_fixed"] = "free_service"
    reward_value: Optional[float] = None
    reset_after_reward: bool = True
    birthday_reward_enabled: bool = False
    birthday_reward_type: Optional[Literal["free_service", "discount_percent", "discount_fixed"]] = None
    birthday_reward_value: Optional[float] = None
    visits_expire_months: Optional[int] = None

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    role: Literal["platform_admin", "company_admin", "customer"]
    company_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    role: Literal["platform_admin", "company_admin", "customer"]
    company_id: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Customer(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    company_id: str
    name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    birthday: Optional[str] = None
    total_visits: int = 0
    current_visits: int = 0
    total_rewards: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CustomerCreate(BaseModel):
    name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    birthday: Optional[str] = None

class CustomerUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    birthday: Optional[str] = None

class Visit(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    company_id: str
    customer_id: str
    recorded_by: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    notes: Optional[str] = None

class VisitCreate(BaseModel):
    customer_id: str
    notes: Optional[str] = None

class Reward(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    company_id: str
    customer_id: str
    reward_type: str
    reward_value: Optional[float] = None
    earned_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    redeemed: bool = False
    redeemed_at: Optional[datetime] = None
    is_birthday_reward: bool = False

class CompanyStats(BaseModel):
    total_customers: int
    total_visits: int
    total_rewards: int
    active_customers: int

class PlatformStats(BaseModel):
    total_companies: int
    total_customers: int
    total_visits: int
    total_rewards: int

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, role: str, company_id: Optional[str] = None) -> str:
    payload = {
        'user_id': user_id,
        'role': role,
        'company_id': company_id,
        'exp': datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    payload = decode_token(token)
    user = await db.users.find_one({"id": payload['user_id']}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user

async def get_company_from_subdomain(request: Request) -> Optional[str]:
    host = request.headers.get('host', '')
    subdomain = host.split('.')[0] if '.' in host else None
    if subdomain and subdomain not in ['points-pro', 'localhost:3000']:
        company = await db.companies.find_one({"subdomain": subdomain}, {"_id": 0})
        return company['id'] if company else None
    return None

@api_router.post("/auth/register")
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    if user_data.role == "customer" and user_data.company_id:
        customer = Customer(
            company_id=user_data.company_id,
            name=user_data.email.split('@')[0],
            email=user_data.email
        )
        await db.customers.insert_one(customer.model_dump())
    
    user = User(
        email=user_data.email,
        role=user_data.role,
        company_id=user_data.company_id
    )
    user_dict = user.model_dump()
    user_dict['password'] = hash_password(user_data.password)
    
    await db.users.insert_one(user_dict)
    token = create_token(user.id, user.role, user.company_id)
    
    return {"token": token, "user": user}

@api_router.post("/auth/login")
async def login(credentials: UserLogin, request: Request):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user or not verify_password(credentials.password, user['password']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    company_id = await get_company_from_subdomain(request)
    if user['role'] in ['company_admin', 'customer'] and company_id and user['company_id'] != company_id:
        raise HTTPException(status_code=403, detail="Access denied for this company")
    
    token = create_token(user['id'], user['role'], user.get('company_id'))
    return {"token": token, "user": {k: v for k, v in user.items() if k != 'password'}}

@api_router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return {k: v for k, v in current_user.items() if k != 'password'}

class CompanyWithLoyaltyRuleCreate(BaseModel):
    name: str
    subdomain: str
    logo_url: Optional[str] = None
    primary_color: str = "#0F172A"
    secondary_color: str = "#64748B"
    banner_url: Optional[str] = None
    loyalty_rule: LoyaltyRuleCreate

@api_router.post("/admin/companies", response_model=Company)
async def create_company(
    request_data: CompanyWithLoyaltyRuleCreate,
    current_user: dict = Depends(get_current_user)
):
    if current_user['role'] != 'platform_admin':
        raise HTTPException(status_code=403, detail="Access denied")
    
    existing = await db.companies.find_one({"subdomain": request_data.subdomain}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Subdomain already exists")
    
    # Extract company data
    company_data = CompanyCreate(
        name=request_data.name,
        subdomain=request_data.subdomain,
        logo_url=request_data.logo_url,
        primary_color=request_data.primary_color,
        secondary_color=request_data.secondary_color,
        banner_url=request_data.banner_url
    )
    
    company = Company(**company_data.model_dump())
    await db.companies.insert_one(company.model_dump())
    
    rule = LoyaltyRule(company_id=company.id, **request_data.loyalty_rule.model_dump())
    await db.loyalty_rules.insert_one(rule.model_dump())
    
    return company

@api_router.get("/admin/companies", response_model=List[Company])
async def get_companies(current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'platform_admin':
        raise HTTPException(status_code=403, detail="Access denied")
    companies = await db.companies.find({}, {"_id": 0}).to_list(1000)
    return companies

@api_router.get("/admin/companies/{company_id}", response_model=Company)
async def get_company(company_id: str, current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'platform_admin':
        raise HTTPException(status_code=403, detail="Access denied")
    company = await db.companies.find_one({"id": company_id}, {"_id": 0})
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    return company

@api_router.put("/admin/companies/{company_id}", response_model=Company)
async def update_company(
    company_id: str,
    company_data: CompanyCreate,
    current_user: dict = Depends(get_current_user)
):
    if current_user['role'] != 'platform_admin':
        raise HTTPException(status_code=403, detail="Access denied")
    
    result = await db.companies.update_one(
        {"id": company_id},
        {"$set": company_data.model_dump()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Company not found")
    
    company = await db.companies.find_one({"id": company_id}, {"_id": 0})
    return company

@api_router.delete("/admin/companies/{company_id}")
async def delete_company(company_id: str, current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'platform_admin':
        raise HTTPException(status_code=403, detail="Access denied")
    
    result = await db.companies.delete_one({"id": company_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Company not found")
    
    return {"message": "Company deleted"}

@api_router.get("/admin/stats", response_model=PlatformStats)
async def get_platform_stats(current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'platform_admin':
        raise HTTPException(status_code=403, detail="Access denied")
    
    total_companies = await db.companies.count_documents({})
    total_customers = await db.customers.count_documents({})
    total_visits = await db.visits.count_documents({})
    total_rewards = await db.rewards.count_documents({})
    
    return PlatformStats(
        total_companies=total_companies,
        total_customers=total_customers,
        total_visits=total_visits,
        total_rewards=total_rewards
    )

@api_router.get("/company/profile")
async def get_company_profile(request: Request):
    company_id = await get_company_from_subdomain(request)
    if not company_id:
        raise HTTPException(status_code=404, detail="Company not found")
    
    company = await db.companies.find_one({"id": company_id}, {"_id": 0})
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    
    loyalty_rule = await db.loyalty_rules.find_one({"company_id": company_id}, {"_id": 0})
    
    return {"company": company, "loyalty_rule": loyalty_rule}

@api_router.put("/company/settings")
async def update_company_settings(
    settings: LoyaltyRuleCreate,
    current_user: dict = Depends(get_current_user)
):
    if current_user['role'] != 'company_admin':
        raise HTTPException(status_code=403, detail="Access denied")
    
    result = await db.loyalty_rules.update_one(
        {"company_id": current_user['company_id']},
        {"$set": settings.model_dump()}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Loyalty rule not found")
    
    return {"message": "Settings updated"}

@api_router.get("/customers", response_model=List[Customer])
async def get_customers(current_user: dict = Depends(get_current_user)):
    if current_user['role'] not in ['company_admin']:
        raise HTTPException(status_code=403, detail="Access denied")
    
    customers = await db.customers.find(
        {"company_id": current_user['company_id']},
        {"_id": 0}
    ).to_list(1000)
    return customers

@api_router.post("/customers", response_model=Customer)
async def create_customer(
    customer_data: CustomerCreate,
    current_user: dict = Depends(get_current_user)
):
    if current_user['role'] != 'company_admin':
        raise HTTPException(status_code=403, detail="Access denied")
    
    customer = Customer(
        company_id=current_user['company_id'],
        **customer_data.model_dump()
    )
    await db.customers.insert_one(customer.model_dump())
    return customer

@api_router.get("/customers/{customer_id}", response_model=Customer)
async def get_customer(customer_id: str, current_user: dict = Depends(get_current_user)):
    if current_user['role'] not in ['company_admin']:
        raise HTTPException(status_code=403, detail="Access denied")
    
    customer = await db.customers.find_one(
        {"id": customer_id, "company_id": current_user['company_id']},
        {"_id": 0}
    )
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    return customer

@api_router.put("/customers/{customer_id}", response_model=Customer)
async def update_customer(
    customer_id: str,
    customer_data: CustomerUpdate,
    current_user: dict = Depends(get_current_user)
):
    if current_user['role'] != 'company_admin':
        raise HTTPException(status_code=403, detail="Access denied")
    
    result = await db.customers.update_one(
        {"id": customer_id, "company_id": current_user['company_id']},
        {"$set": {k: v for k, v in customer_data.model_dump().items() if v is not None}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Customer not found")
    
    customer = await db.customers.find_one({"id": customer_id}, {"_id": 0})
    return customer

@api_router.delete("/customers/{customer_id}")
async def delete_customer(customer_id: str, current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'company_admin':
        raise HTTPException(status_code=403, detail="Access denied")
    
    result = await db.customers.delete_one(
        {"id": customer_id, "company_id": current_user['company_id']}
    )
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Customer not found")
    
    return {"message": "Customer deleted"}

@api_router.post("/visits", response_model=Visit)
async def record_visit(
    visit_data: VisitCreate,
    current_user: dict = Depends(get_current_user)
):
    if current_user['role'] != 'company_admin':
        raise HTTPException(status_code=403, detail="Access denied")
    
    customer = await db.customers.find_one(
        {"id": visit_data.customer_id, "company_id": current_user['company_id']},
        {"_id": 0}
    )
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    
    visit = Visit(
        company_id=current_user['company_id'],
        customer_id=visit_data.customer_id,
        recorded_by=current_user['id'],
        notes=visit_data.notes
    )
    await db.visits.insert_one(visit.model_dump())
    
    await db.customers.update_one(
        {"id": visit_data.customer_id},
        {"$inc": {"total_visits": 1, "current_visits": 1}}
    )
    
    loyalty_rule = await db.loyalty_rules.find_one(
        {"company_id": current_user['company_id']},
        {"_id": 0}
    )
    
    if loyalty_rule and customer['current_visits'] + 1 >= loyalty_rule['visits_required']:
        reward = Reward(
            company_id=current_user['company_id'],
            customer_id=visit_data.customer_id,
            reward_type=loyalty_rule['reward_type'],
            reward_value=loyalty_rule.get('reward_value')
        )
        await db.rewards.insert_one(reward.model_dump())
        
        reset_value = 0 if loyalty_rule.get('reset_after_reward', True) else customer['current_visits'] + 1
        await db.customers.update_one(
            {"id": visit_data.customer_id},
            {"$set": {"current_visits": reset_value}, "$inc": {"total_rewards": 1}}
        )
    
    return visit

@api_router.get("/visits", response_model=List[Visit])
async def get_visits(
    customer_id: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    query = {"company_id": current_user['company_id']}
    if customer_id:
        query["customer_id"] = customer_id
    
    visits = await db.visits.find(query, {"_id": 0}).sort("timestamp", -1).to_list(1000)
    return visits

@api_router.get("/rewards", response_model=List[Reward])
async def get_rewards(
    customer_id: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    if current_user['role'] == 'company_admin':
        query = {"company_id": current_user['company_id']}
    elif current_user['role'] == 'customer':
        user_customer = await db.customers.find_one(
            {"email": current_user['email'], "company_id": current_user['company_id']},
            {"_id": 0}
        )
        if not user_customer:
            return []
        query = {"customer_id": user_customer['id']}
    else:
        raise HTTPException(status_code=403, detail="Access denied")
    
    if customer_id and current_user['role'] == 'company_admin':
        query["customer_id"] = customer_id
    
    rewards = await db.rewards.find(query, {"_id": 0}).sort("earned_at", -1).to_list(1000)
    return rewards

@api_router.post("/rewards/{reward_id}/redeem")
async def redeem_reward(reward_id: str, current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'company_admin':
        raise HTTPException(status_code=403, detail="Access denied")
    
    result = await db.rewards.update_one(
        {"id": reward_id, "company_id": current_user['company_id']},
        {"$set": {"redeemed": True, "redeemed_at": datetime.now(timezone.utc)}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Reward not found")
    
    return {"message": "Reward redeemed"}

@api_router.get("/stats", response_model=CompanyStats)
async def get_company_stats(current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'company_admin':
        raise HTTPException(status_code=403, detail="Access denied")
    
    total_customers = await db.customers.count_documents({"company_id": current_user['company_id']})
    total_visits = await db.visits.count_documents({"company_id": current_user['company_id']})
    total_rewards = await db.rewards.count_documents({"company_id": current_user['company_id']})
    
    thirty_days_ago = datetime.now(timezone.utc) - timedelta(days=30)
    active_customers = await db.visits.distinct(
        "customer_id",
        {"company_id": current_user['company_id'], "timestamp": {"$gte": thirty_days_ago}}
    )
    
    return CompanyStats(
        total_customers=total_customers,
        total_visits=total_visits,
        total_rewards=total_rewards,
        active_customers=len(active_customers)
    )

@api_router.get("/customer/card")
async def get_customer_card(current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'customer':
        raise HTTPException(status_code=403, detail="Access denied")
    
    customer = await db.customers.find_one(
        {"email": current_user['email'], "company_id": current_user['company_id']},
        {"_id": 0}
    )
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    
    loyalty_rule = await db.loyalty_rules.find_one(
        {"company_id": current_user['company_id']},
        {"_id": 0}
    )
    
    company = await db.companies.find_one(
        {"id": current_user['company_id']},
        {"_id": 0}
    )
    
    return {
        "customer": customer,
        "loyalty_rule": loyalty_rule,
        "company": company
    }

@api_router.get("/customer/visits")
async def get_customer_visits(current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'customer':
        raise HTTPException(status_code=403, detail="Access denied")
    
    customer = await db.customers.find_one(
        {"email": current_user['email'], "company_id": current_user['company_id']},
        {"_id": 0}
    )
    if not customer:
        return []
    
    visits = await db.visits.find(
        {"customer_id": customer['id']},
        {"_id": 0}
    ).sort("timestamp", -1).to_list(1000)
    return visits

@api_router.get("/customer/rewards")
async def get_customer_rewards(current_user: dict = Depends(get_current_user)):
    if current_user['role'] != 'customer':
        raise HTTPException(status_code=403, detail="Access denied")
    
    customer = await db.customers.find_one(
        {"email": current_user['email'], "company_id": current_user['company_id']},
        {"_id": 0}
    )
    if not customer:
        return []
    
    rewards = await db.rewards.find(
        {"customer_id": customer['id']},
        {"_id": 0}
    ).sort("earned_at", -1).to_list(1000)
    return rewards

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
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