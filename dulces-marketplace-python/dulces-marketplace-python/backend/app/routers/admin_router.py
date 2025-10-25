from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models import User, Order
from ..schemas import UserOut, OrderOut, OrderItemOut
from ..auth import require_role

router = APIRouter(prefix="/admin", tags=["Admin"], dependencies=[Depends(require_role("ADMIN"))])

@router.get("/users", response_model=List[UserOut])
def list_users(db: Session = Depends(get_db)):
    return db.query(User).order_by(User.created_at.desc()).all()

@router.get("/orders", response_model=List[OrderOut])
def list_orders(db: Session = Depends(get_db)):
    orders = db.query(Order).order_by(Order.created_at.desc()).all()
    out: List[OrderOut] = []
    for o in orders:
        items_out = [
            OrderItemOut(product_id=i.product_id, quantity=i.quantity, unit_price=float(i.unit_price), product_name=i.product.name if i.product else "")
            for i in o.items
        ]
        out.append(OrderOut(id=o.id, created_at=o.created_at, status=o.status, items=items_out))
    return out
