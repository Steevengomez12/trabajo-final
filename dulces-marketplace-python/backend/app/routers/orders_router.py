from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models import Order, OrderItem, Product, User
from ..schemas import OrderCreate, OrderOut, OrderItemOut
from ..auth import get_current_user

router = APIRouter(prefix="/orders", tags=["Orders"])

@router.post("", response_model=OrderOut, status_code=201)
def create_order(payload: OrderCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if not payload.items:
        raise HTTPException(status_code=400, detail="La orden está vacía")
    order = Order(user_id=user.id, status="CREATED")
    db.add(order)
    db.flush()
    items_out: List[OrderItemOut] = []
    for item in payload.items:
        product = db.query(Product).filter(Product.id == item.product_id).with_for_update().first()
        if not product:
            raise HTTPException(status_code=404, detail=f"Producto {item.product_id} no existe")
        if product.stock < item.quantity:
            raise HTTPException(status_code=400, detail=f"Stock insuficiente para {product.name}")
        product.stock -= item.quantity
        order_item = OrderItem(order_id=order.id, product_id=product.id, quantity=item.quantity, unit_price=float(product.price))
        db.add(order_item)
        items_out.append(OrderItemOut(product_id=product.id, quantity=item.quantity, unit_price=float(product.price), product_name=product.name))
    db.commit()
    db.refresh(order)
    return OrderOut(id=order.id, created_at=order.created_at, status=order.status, items=items_out)

@router.get("/my", response_model=List[OrderOut])
def my_orders(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    orders = db.query(Order).filter(Order.user_id == user.id).order_by(Order.created_at.desc()).all()
    result: List[OrderOut] = []
    for o in orders:
        items_out = [
            OrderItemOut(product_id=i.product_id, quantity=i.quantity, unit_price=float(i.unit_price), product_name=i.product.name if i.product else "")
            for i in o.items
        ]
        result.append(OrderOut(id=o.id, created_at=o.created_at, status=o.status, items=items_out))
    return result
