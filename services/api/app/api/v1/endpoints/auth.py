import hashlib
import hmac
import re
import secrets
from datetime import datetime, timedelta, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.core.config import settings
from app.core.security import verify_password, get_password_hash, create_access_token, decode_token
from app.core.rate_limit import rate_limiter, get_client_ip
from app.models.user import User, UserProfile, PasswordResetToken
from app.schemas.all_schemas import Token, UserLogin, UserRegister
from app.services.email_service import send_password_reset_email

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login", auto_error=False)

EMAIL_REGEX = re.compile(r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$")


class ForgotPasswordRequest(BaseModel):
    email: str


class ResetPasswordRequest(BaseModel):
    email: str
    code: str
    new_password: str


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str


class UpdateProfileRequest(BaseModel):
    full_name: Optional[str] = None
    home_city: Optional[str] = None
    home_state: Optional[str] = None
    phone: Optional[str] = None
    bio: Optional[str] = None


class DeleteAccountRequest(BaseModel):
    password: str


def _set_private_no_cache(response: Response) -> None:
    response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, private"
    response.headers["Pragma"] = "no-cache"


def _hash_reset_code(email: str, code: str) -> str:
    msg = f"{email.strip().lower()}:{code.strip()}".encode("utf-8")
    return hmac.new(settings.SECRET_KEY.encode("utf-8"), msg, hashlib.sha256).hexdigest()


def _validate_new_password(raw_password: str) -> None:
    if len(raw_password) < 8:
        raise HTTPException(status_code=400, detail="Password must be at least 8 characters long.")
    if len(raw_password.encode("utf-8")) > 72:
        raise HTTPException(status_code=400, detail="Password must be 72 characters or fewer.")


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    """
    Strictly validates the signed JWT Bearer token.
    Never falls back to another user's account — guarantees private isolation.
    """
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Please sign in to continue.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    payload = decode_token(token)
    if not payload or not payload.get("sub"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired or invalid token. Please sign in again.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        user_id = int(payload["sub"])
    except (ValueError, TypeError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid session subject.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user = db.query(User).filter(User.id == user_id).first()
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Account not found or deactivated.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user


def require_admin_user(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator access required.",
        )
    return current_user


@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(
    user_in: UserRegister,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    _set_private_no_cache(response)
    client_ip = get_client_ip(request)
    rate_limiter.check(f"register:{client_ip}", max_requests=10, window_seconds=300)

    clean_email = (user_in.email or "").strip().lower()
    clean_name = (user_in.full_name or "").strip()
    raw_password = user_in.password or ""

    if not EMAIL_REGEX.match(clean_email) or len(clean_email) > 254:
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")
    if len(clean_name) < 2 or len(clean_name) > 100:
        raise HTTPException(status_code=400, detail="Full name must be between 2 and 100 characters.")
    _validate_new_password(raw_password)

    existing = db.query(User).filter(User.email == clean_email).first()
    if existing:
        raise HTTPException(status_code=400, detail="An account with this email already exists.")

    new_user = User(
        email=clean_email,
        hashed_password=get_password_hash(raw_password),
        full_name=clean_name,
        role="traveller",
        is_active=True,
        is_verified=True,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    profile = UserProfile(
        user_id=new_user.id,
        home_city=(user_in.home_city or "India").strip()[:80],
        experience_level=(user_in.experience_level or "Explorer").strip()[:50],
        total_km_travelled=0,
    )
    db.add(profile)
    db.commit()

    token = create_access_token(new_user.id, role=new_user.role)
    return {
        "access_token": token,
        "token_type": "bearer",
        "role": new_user.role,
        "user_id": new_user.id,
        "full_name": new_user.full_name,
        "email": new_user.email,
    }


@router.post("/login", response_model=Token)
def login(
    login_data: UserLogin,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    _set_private_no_cache(response)
    client_ip = get_client_ip(request)
    rate_limiter.check(f"login:{client_ip}", max_requests=20, window_seconds=300)

    clean_email = (login_data.email or "").strip().lower()
    user = db.query(User).filter(User.email == clean_email).first()

    if not user or not user.is_active or not verify_password(login_data.password or "", user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
        )

    token = create_access_token(user.id, role=user.role)
    return {
        "access_token": token,
        "token_type": "bearer",
        "role": user.role,
        "user_id": user.id,
        "full_name": user.full_name,
        "email": user.email,
    }


@router.post("/forgot-password")
def forgot_password(
    req: ForgotPasswordRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    """
    Generates a one-time cryptographically secure 6-digit reset code,
    stores ONLY its HMAC-SHA256 hash with a 15-minute expiry, and emails it to the user.
    Returns a uniform message to prevent email enumeration.
    """
    _set_private_no_cache(response)
    client_ip = get_client_ip(request)
    rate_limiter.check(f"forgot:{client_ip}", max_requests=8, window_seconds=600)

    clean_email = (req.email or "").strip().lower()
    if not EMAIL_REGEX.match(clean_email):
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")

    generic_response = {
        "message": "If an account exists for that email address, a 6-digit recovery code has been sent.",
        "expires_in_minutes": 15,
    }

    user = db.query(User).filter(User.email == clean_email, User.is_active == True).first()
    if not user:
        return generic_response

    # Invalidate any previous unused reset codes for this user
    db.query(PasswordResetToken).filter(
        PasswordResetToken.user_id == user.id,
        PasswordResetToken.used == False,
    ).update({"used": True})

    otp_code = f"{secrets.randbelow(900000) + 100000}"
    reset_record = PasswordResetToken(
        user_id=user.id,
        code_hash=_hash_reset_code(clean_email, otp_code),
        expires_at=datetime.now(timezone.utc) + timedelta(minutes=15),
        used=False,
        attempts=0,
    )
    db.add(reset_record)
    db.commit()

    delivery = send_password_reset_email(user.email, user.full_name, otp_code)
    result = {**generic_response, "email_provider": delivery.get("provider", "smtp")}
    # Only expose local test code when NOT in production and no SMTP/Resend key is configured
    if not settings.is_production and delivery.get("dev_preview_code"):
        result["dev_preview_code"] = delivery["dev_preview_code"]
    return result


@router.post("/reset-password")
def reset_password(
    req: ResetPasswordRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    """Verifies the one-time 6-digit email recovery code and resets the user's password securely."""
    _set_private_no_cache(response)
    client_ip = get_client_ip(request)
    rate_limiter.check(f"reset:{client_ip}", max_requests=10, window_seconds=600)

    clean_email = (req.email or "").strip().lower()
    clean_code = (req.code or "").strip()
    _validate_new_password(req.new_password or "")

    user = db.query(User).filter(User.email == clean_email, User.is_active == True).first()
    if not user:
        raise HTTPException(status_code=400, detail="Invalid or expired recovery code.")

    record = (
        db.query(PasswordResetToken)
        .filter(PasswordResetToken.user_id == user.id, PasswordResetToken.used == False)
        .order_by(PasswordResetToken.id.desc())
        .first()
    )
    if not record:
        raise HTTPException(status_code=400, detail="Invalid or expired recovery code.")

    now = datetime.now(timezone.utc)
    expires_at = record.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)

    if now > expires_at or record.attempts >= 5:
        record.used = True
        db.commit()
        raise HTTPException(status_code=400, detail="Recovery code has expired. Please request a new one.")

    expected_hash = _hash_reset_code(clean_email, clean_code)
    if not hmac.compare_digest(record.code_hash, expected_hash):
        record.attempts += 1
        if record.attempts >= 5:
            record.used = True
        db.commit()
        raise HTTPException(status_code=400, detail="Invalid recovery code. Please check your email and try again.")

    user.hashed_password = get_password_hash(req.new_password)
    record.used = True
    db.commit()

    return {"message": "Password updated successfully. You can now sign in with your new password."}


@router.post("/change-password")
def change_password(
    req: ChangePasswordRequest,
    response: Response,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _set_private_no_cache(response)
    if not verify_password(req.current_password or "", current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Current password is incorrect.")
    _validate_new_password(req.new_password or "")

    current_user.hashed_password = get_password_hash(req.new_password)
    db.commit()
    return {"message": "Your password has been updated securely."}


@router.get("/me")
def get_me(
    response: Response,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _set_private_no_cache(response)
    profile = db.query(UserProfile).filter_by(user_id=current_user.id).first()
    return {
        "id": current_user.id,
        "email": current_user.email,
        "full_name": current_user.full_name,
        "role": current_user.role,
        "phone": profile.phone if profile else "",
        "bio": profile.bio if profile else "Safar Road Traveller",
        "avatar_url": profile.avatar_url if profile else None,
        "home_city": profile.home_city if profile else "India",
        "home_state": profile.home_state if profile else "",
        "experience_level": profile.experience_level if profile else "Explorer",
        "travel_interests": profile.travel_interests if profile else ["mountains", "highways"],
        "total_km_travelled": profile.total_km_travelled if profile else 0,
    }


@router.put("/me")
def update_me(
    req: UpdateProfileRequest,
    response: Response,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _set_private_no_cache(response)
    if req.full_name is not None:
        clean_name = req.full_name.strip()
        if len(clean_name) < 2 or len(clean_name) > 100:
            raise HTTPException(status_code=400, detail="Full name must be between 2 and 100 characters.")
        current_user.full_name = clean_name

    profile = db.query(UserProfile).filter_by(user_id=current_user.id).first()
    if not profile:
        profile = UserProfile(user_id=current_user.id)
        db.add(profile)

    if req.home_city is not None:
        profile.home_city = req.home_city.strip()[:80]
    if req.home_state is not None:
        profile.home_state = req.home_state.strip()[:80]
    if req.phone is not None:
        profile.phone = req.phone.strip()[:30]
    if req.bio is not None:
        profile.bio = req.bio.strip()[:400]

    db.commit()
    return get_me(response=response, current_user=current_user, db=db)


@router.delete("/me")
def delete_my_account(
    req: DeleteAccountRequest,
    response: Response,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Allows users to permanently erase their account and all private data (DPDP/GDPR compliant)."""
    _set_private_no_cache(response)
    if not verify_password(req.password or "", current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Password verification failed. Account was not deleted.")

    db.delete(current_user)
    db.commit()
    return {"message": "Your account and all private data have been permanently deleted."}
