from fastapi import APIRouter
from .endpoints import auth, products, banners, blog, dashboard, promos, users, crm

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(products.router)
api_router.include_router(banners.router)
api_router.include_router(blog.router)
api_router.include_router(dashboard.router)
api_router.include_router(promos.router)
api_router.include_router(users.router)
api_router.include_router(crm.router)
