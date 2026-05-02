from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime, date


class UserCreate(BaseModel):
    email: EmailStr
    username: str
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    email: str
    username: str
    created_at: datetime

    model_config = {"from_attributes": True}


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


class InvestmentCreate(BaseModel):
    name: str
    symbol: Optional[str] = None
    asset_type: str
    quantity: float
    purchase_price: float
    current_price: float
    purchase_date: date


class InvestmentUpdate(BaseModel):
    name: Optional[str] = None
    symbol: Optional[str] = None
    asset_type: Optional[str] = None
    quantity: Optional[float] = None
    purchase_price: Optional[float] = None
    current_price: Optional[float] = None
    purchase_date: Optional[date] = None


class InvestmentResponse(BaseModel):
    id: int
    user_id: int
    name: str
    symbol: Optional[str]
    asset_type: str
    quantity: float
    purchase_price: float
    current_price: float
    purchase_date: date
    created_at: datetime
    updated_at: datetime
    total_value: float
    total_cost: float
    gain_loss: float
    gain_loss_pct: float

    model_config = {"from_attributes": True}


class TransactionCreate(BaseModel):
    investment_id: int
    transaction_type: str
    quantity: float
    price: float
    notes: Optional[str] = None
    transaction_date: Optional[datetime] = None


class TransactionResponse(BaseModel):
    id: int
    user_id: int
    investment_id: int
    transaction_type: str
    quantity: float
    price: float
    total_amount: float
    transaction_date: datetime
    notes: Optional[str]
    investment_name: Optional[str] = None
    investment_symbol: Optional[str] = None

    model_config = {"from_attributes": True}


class AssetTypeSummary(BaseModel):
    asset_type: str
    total_value: float
    total_cost: float
    gain_loss: float
    count: int


class PortfolioSummary(BaseModel):
    total_value: float
    total_cost: float
    total_gain_loss: float
    total_gain_loss_pct: float
    asset_breakdown: List[AssetTypeSummary]
    investment_count: int
