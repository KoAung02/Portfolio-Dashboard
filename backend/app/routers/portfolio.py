from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from .. import models, schemas, auth

router = APIRouter(prefix="/api/portfolio", tags=["portfolio"])


@router.get("/summary", response_model=schemas.PortfolioSummary)
def get_summary(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    investments = db.query(models.Investment).filter(models.Investment.user_id == current_user.id).all()
    total_value = sum(i.quantity * i.current_price for i in investments)
    total_cost = sum(i.quantity * i.purchase_price for i in investments)
    total_gain_loss = total_value - total_cost
    total_gain_loss_pct = (total_gain_loss / total_cost * 100) if total_cost > 0 else 0

    groups: dict = {}
    for inv in investments:
        at = inv.asset_type
        if at not in groups:
            groups[at] = {"total_value": 0.0, "total_cost": 0.0, "count": 0}
        groups[at]["total_value"] += inv.quantity * inv.current_price
        groups[at]["total_cost"] += inv.quantity * inv.purchase_price
        groups[at]["count"] += 1

    breakdown = [
        schemas.AssetTypeSummary(
            asset_type=at,
            total_value=v["total_value"],
            total_cost=v["total_cost"],
            gain_loss=v["total_value"] - v["total_cost"],
            count=v["count"],
        )
        for at, v in groups.items()
    ]

    return schemas.PortfolioSummary(
        total_value=total_value,
        total_cost=total_cost,
        total_gain_loss=total_gain_loss,
        total_gain_loss_pct=total_gain_loss_pct,
        asset_breakdown=breakdown,
        investment_count=len(investments),
    )
