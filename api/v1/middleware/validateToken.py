"""
Token validation middleware for FastAPI
"""
import os
from datetime import datetime
from typing import Optional
from fastapi import Depends, HTTPException, Cookie, Request
from jwt import decode as jwt_decode
from jwt import DecodeError, ExpiredSignatureError
from sqlalchemy.orm import Session

from api.v1.config.dbconnection import SessionLocal
from api.v1.models.user import User


def get_db():
    """Get database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


async def validate_token(
    request: Request,
    db: Session = Depends(get_db)
) -> dict:
    """
    Validate JWT token from cookies and attach user info to request.
    
    Usage in routes:
        from fastapi import Depends
        
        @app.get("/protected")
        async def protected_route(user: dict = Depends(validate_token)):
            return {"message": f"Hello {user['email']}"}
    
    Args:
        request: FastAPI request object to extract cookies from
        db: Database session
    
    Returns:
        dict: User information
        
    Raises:
        HTTPException: If token is missing, invalid, or user not found
    """

    # Extract token from cookies - try multiple approaches for compatibility
    access_token = request.cookies.get("accessToken")
    
    # print(f"[validate_token] Request : {request.url.path} {request.method}")
    # print(f"[validate_token] Received cookies: {request.cookies}")
    print(f"[validate_token] accessToken: {access_token}")
    
    # Check if token is provided
    if not access_token:
        print("[validate_token] No accessToken found in cookies")
        raise HTTPException(
            status_code=401,
            detail="User is not authorized or token is missing"
        )
    
    # Get JWT secret
    access_token_secret = os.getenv('ACCESS_TOKEN_SECRET')
    if not access_token_secret:
        raise HTTPException(
            status_code=500,
            detail="Internal server error: ACCESS_TOKEN_SECRET is not defined"
        )
    
    try:
        # Verify and decode token
        payload = jwt_decode(access_token, access_token_secret, algorithms=["HS256"])
        user_id: str = payload.get("user", {}).get("id")
        
        if not user_id:
            raise HTTPException(status_code=401, detail="User is not authorized")
            
    except ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except DecodeError:
        raise HTTPException(status_code=401, detail="Invalid token")
    except Exception as e:
        print(f"[validate_token] Token decode error: {str(e)}")
        raise HTTPException(status_code=401, detail="User is not authorized")
    
    # Query user from database
    db_user = db.query(User).filter(User.id == user_id).first()
    
    if not db_user:
        raise HTTPException(status_code=401, detail="User is not authorized")
    
    if not db_user.is_active:
        raise HTTPException(status_code=403, detail="User account is inactive")
    
    # Return user info
    return {
        "id": db_user.id,
        "email": db_user.email,
        "first_name": db_user.first_name,
        "last_name": db_user.last_name,
        "role": db_user.role
    }
