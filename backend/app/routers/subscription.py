from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import List
from ..database import get_db
from ..models import User
from ..schemas import SubscriptionPlan, UserSubscription, UpgradeRequest, UsageStats
from ..utils import get_current_user

router = APIRouter(tags=["subscription"])

# Define subscription plans
SUBSCRIPTION_PLANS = {
    "free": {
        "name": "free",
        "display_name": "Free",
        "price": 0,
        "view_limit": 20,
        "chat_limit": None,  # Can only chat with mutual matches
        "features": [
            "20 profile views per month",
            "Chat with mutual matches only",
            "Basic profile features"
        ]
    },
    "basic": {
        "name": "basic",
        "display_name": "Basic",
        "price": 500,
        "view_limit": 50,
        "chat_limit": 5,
        "features": [
            "50 profile views per month",
            "Chat with up to 5 people",
            "Enhanced profile visibility",
            "Priority customer support"
        ]
    },
    "standard": {
        "name": "standard",
        "display_name": "Standard",
        "price": 1000,
        "view_limit": 100,
        "chat_limit": 20,
        "features": [
            "100 profile views per month",
            "Chat with up to 20 people",
            "Advanced matching algorithms",
            "Profile boost feature",
            "Priority customer support"
        ]
    },
    "premium": {
        "name": "premium",
        "display_name": "Premium",
        "price": 2000,
        "view_limit": None,  # Unlimited
        "chat_limit": None,  # Unlimited
        "features": [
            "Unlimited profile views",
            "Unlimited chats",
            "VIP profile badge",
            "Advanced matching algorithms",
            "Profile boost feature",
            "24/7 priority support",
            "Read receipts"
        ]
    }
}


def check_and_reset_monthly_limits(user: User, db: Session):
    """Check if monthly limits need to be reset"""
    if user.views_reset_date and datetime.utcnow() > user.views_reset_date + timedelta(days=30):
        user.views_count = 0
        user.views_reset_date = datetime.utcnow()
        db.commit()
        db.refresh(user)


@router.get("/plans", response_model=List[SubscriptionPlan])
async def get_subscription_plans():
    """Get all available subscription plans"""
    return [SubscriptionPlan(**plan) for plan in SUBSCRIPTION_PLANS.values()]


@router.get("/current", response_model=UserSubscription)
async def get_current_subscription(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get current user's subscription details"""
    check_and_reset_monthly_limits(current_user, db)
    
    plan = SUBSCRIPTION_PLANS.get(current_user.plan_type, SUBSCRIPTION_PLANS["free"])
    
    return UserSubscription(
        plan_type=current_user.plan_type,
        plan_expiry=current_user.plan_expiry,
        views_count=current_user.views_count,
        chats_count=current_user.chats_count,
        views_reset_date=current_user.views_reset_date,
        view_limit=plan["view_limit"],
        chat_limit=plan["chat_limit"]
    )


@router.post("/upgrade")
async def upgrade_subscription(
    upgrade_request: UpgradeRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Upgrade user's subscription plan"""
    plan_type = upgrade_request.plan_type.lower()
    
    if plan_type not in SUBSCRIPTION_PLANS:
        raise HTTPException(status_code=400, detail="Invalid plan type")
    
    # Update user's plan
    current_user.plan_type = plan_type
    
    # Set expiry to 30 days from now for paid plans
    if plan_type != "free":
        if current_user.plan_expiry and current_user.plan_expiry > datetime.utcnow():
            # Extend existing subscription
            current_user.plan_expiry = current_user.plan_expiry + timedelta(days=30)
        else:
            # New subscription
            current_user.plan_expiry = datetime.utcnow() + timedelta(days=30)
    else:
        current_user.plan_expiry = None
    
    # Reset usage counters
    current_user.views_count = 0
    current_user.chats_count = 0
    current_user.views_reset_date = datetime.utcnow()
    
    db.commit()
    db.refresh(current_user)
    
    return {
        "message": f"Successfully upgraded to {SUBSCRIPTION_PLANS[plan_type]['display_name']} plan",
        "plan_type": plan_type,
        "plan_expiry": current_user.plan_expiry
    }


@router.get("/usage", response_model=UsageStats)
async def get_usage_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get current user's usage statistics"""
    check_and_reset_monthly_limits(current_user, db)
    
    plan = SUBSCRIPTION_PLANS.get(current_user.plan_type, SUBSCRIPTION_PLANS["free"])
    
    # Check if user can view more profiles
    can_view_more = True
    if plan["view_limit"] is not None:
        can_view_more = current_user.views_count < plan["view_limit"]
    
    # Check if user can chat more
    can_chat_more = True
    if plan["chat_limit"] is not None:
        can_chat_more = current_user.chats_count < plan["chat_limit"]
    
    return UsageStats(
        plan_type=current_user.plan_type,
        views_used=current_user.views_count,
        views_limit=plan["view_limit"],
        chats_used=current_user.chats_count,
        chats_limit=plan["chat_limit"],
        can_view_more=can_view_more,
        can_chat_more=can_chat_more
    )
