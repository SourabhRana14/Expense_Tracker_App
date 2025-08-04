

from fastapi import APIRouter , Depends , HTTPException , status
from schemas import  *
from models import  *
from database import  *
from sqlalchemy.orm import  Session
from passlib.context import CryptContext
from typing import Annotated
from datetime import timedelta , datetime , timezone
from jose import JWTError , jwt
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

security = HTTPBearer()


class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    email: str | None = None


SECRET_KEY = "ca1b47ccac677d7f8b911ce9edcf7177c2bb1eae7b8ca31032201a7ad41a2277"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30







pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")




def authenticate_user(email: str, password: str, db: Session):
    user = db.query(User).filter(User.email == email).first()
    if not user:
        return False
    if not pwd_context.verify(password , user.password):
        return False
    return user


def create_access_token(data: dict, expires_delta: timedelta | None = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta

    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt



async def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(security)],
    db: Session = Depends(get_db)
):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        token_data = TokenData(email=email)
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

    user = db.query(User).filter(User.email == token_data.email).first()
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user




router = APIRouter(tags=["User Management"])



@router.post("/register",response_model=UserResponse)
async def register(create_user : UserBase , db : Session = Depends(get_db)):

    if  db.query(User).filter(User.email == create_user.email).first():
           raise HTTPException(
            status_code=400, detail = f"Email Already registered"
           )

    create_user_model = User(
        name  = create_user.name,
        phone=create_user.phone,
        email=create_user.email,
        password=pwd_context.hash(create_user.password)


    )
    db.add(create_user_model)
    db.commit()
    db.refresh(create_user_model)
    return create_user_model


@router.post("/login")
async def login(email : str , password : str ,db:Session = Depends(get_db)):


    user = authenticate_user(email , password, db)
    if not user:
       raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED)

    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    return Token(access_token=access_token, token_type="bearer")



@router.post("/update-password")
async def update_password(current_password : str , new_password : str , user : User = Depends(get_current_user),db:Session = Depends(get_db)):

    if not pwd_context.verify(current_password ,  user.password):
        raise HTTPException(
            status_code=400, detail=f"Wrong current password"
        )
    user.password = pwd_context.hash(new_password)
    db.commit()
    return {"msg":"Password Changed successfully"}


@router.put("/profile",response_model=UserResponse)
async def update_profile(payload : Profile , db : Session = Depends(get_db) , user : User = Depends(get_current_user)):


    if  payload.name is not None:
        user.name = payload.name

    if payload.phone is not None:
        user.phone = payload.phone


    db.commit()
    return user








