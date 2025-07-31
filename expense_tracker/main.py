from database import  *
from models import *
from fastapi import FastAPI
from auth import router





Base.metadata.create_all(bind=engine)


api = FastAPI()
api.include_router(router)