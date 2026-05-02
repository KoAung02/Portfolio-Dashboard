from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from ..database import get_db
from .. import models, schemas, auth

router = APIRouter(prefix="/api/investments", tags=["investments"])


def enrich(inv: models.Investment) -> dict:
    total_value = inv.quantity * inv.current_price
    total_cost = inv.quantity * inv.purchase_price
    gain_loss = total_value - total_cost
    gain_loss_pct = (gain_loss / total_cost * 100) if total_cost > 0 else 0
    d = {c.name: getattr(inv, c.name) for c in inv.__table__.columns}
    d.update(total_value=total_value, total_cost=total_cost, gain_loss=gain_loss, gain_loss_pct=gain_loss_pct)
    return d


@router.get("/", response_model=List[schemas.InvestmentResponse])
def list_investments(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    investments = db.query(models.Investment).filter(models.Investment.user_id == current_user.id).all()
    return [enrich(inv) for inv in investments]


@router.post("/", response_model=schemas.InvestmentResponse, status_code=201)
def create_investment(
    data: schemas.InvestmentCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    inv = models.Investment(user_id=current_user.id, **data.model_dump())
    db.add(inv)
    db.flush()
    tx = models.Transaction(
        user_id=current_user.id,
        investment_id=inv.id,
        transaction_type="buy",
        quantity=data.quantity,
        price=data.purchase_price,
        total_amount=data.quantity * data.purchase_price,
        transaction_date=datetime.combine(data.purchase_date, datetime.min.time()),
        notes="Initial purchase",
    )
    db.add(tx)
    db.commit()
    db.refresh(inv)
    return enrich(inv)


@router.get("/{investment_id}", response_model=schemas.InvestmentResponse)
def get_investment(
    investment_id: int,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    inv = db.query(models.Investment).filter(
        models.Investment.id == investment_id,
        models.Investment.user_id == current_user.id,
    ).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Investment not found")
    return enrich(inv)


@router.put("/{investment_id}", response_model=schemas.InvestmentResponse)
def update_investment(
    investment_id: int,
    data: schemas.InvestmentUpdate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    inv = db.query(models.Investment).filter(
        models.Investment.id == investment_id,
        models.Investment.user_id == current_user.id,
    ).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Investment not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(inv, key, value)
    inv.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(inv)
    return enrich(inv)


@router.delete("/{investment_id}", status_code=204)
def delete_investment(
    investment_id: int,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    inv = db.query(models.Investment).filter(
        models.Investment.id == investment_id,
        models.Investment.user_id == current_user.id,
    ).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Investment not found")
    db.delete(inv)
    db.commit()
