from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from ..database import get_db
from .. import models, schemas, auth

router = APIRouter(prefix="/api/transactions", tags=["transactions"])


@router.get("/", response_model=List[schemas.TransactionResponse])
def list_transactions(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    txs = (
        db.query(models.Transaction)
        .filter(models.Transaction.user_id == current_user.id)
        .order_by(models.Transaction.transaction_date.desc())
        .all()
    )
    result = []
    for t in txs:
        inv = db.query(models.Investment).filter(models.Investment.id == t.investment_id).first()
        d = {c.name: getattr(t, c.name) for c in t.__table__.columns}
        d["investment_name"] = inv.name if inv else None
        d["investment_symbol"] = inv.symbol if inv else None
        result.append(d)
    return result


@router.post("/", response_model=schemas.TransactionResponse, status_code=201)
def create_transaction(
    data: schemas.TransactionCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    inv = db.query(models.Investment).filter(
        models.Investment.id == data.investment_id,
        models.Investment.user_id == current_user.id,
    ).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Investment not found")

    if data.transaction_type == "sell":
        if data.quantity > inv.quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Cannot sell {data.quantity} units — you only hold {inv.quantity}",
            )
        inv.quantity = round(inv.quantity - data.quantity, 10)
        inv.updated_at = datetime.utcnow()
    elif data.transaction_type == "buy":
        inv.quantity = round(inv.quantity + data.quantity, 10)
        inv.updated_at = datetime.utcnow()

    tx = models.Transaction(
        user_id=current_user.id,
        investment_id=data.investment_id,
        transaction_type=data.transaction_type,
        quantity=data.quantity,
        price=data.price,
        total_amount=data.quantity * data.price,
        transaction_date=data.transaction_date or datetime.utcnow(),
        notes=data.notes,
    )
    db.add(tx)
    db.commit()
    db.refresh(tx)
    d = {c.name: getattr(tx, c.name) for c in tx.__table__.columns}
    d["investment_name"] = inv.name
    d["investment_symbol"] = inv.symbol
    return d
