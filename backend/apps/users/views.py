"""API مدیریت کاربران — همهٔ endpointها فقط برای ادمین."""
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from apps.common.permissions import IsAdminRole, IsActiveUser
from apps.common.exceptions import BusinessRuleError
from apps.products.models import Product
from apps.products.serializers import ProductResponseSerializer
from apps.users import services
from apps.users.models import Favorite
from apps.users.serializers import FavoriteCreateSerializer, UserCreateSerializer, UserResponseSerializer, UserUpdateSerializer


@api_view(["GET", "POST"])
@permission_classes([IsAdminRole])
def users_collection(request):
    """GET: لیست کاربران (فیلتر: role، search) | POST: ایجاد کاربر."""
    if request.method == "GET":
        role = request.query_params.get("role")
        search = request.query_params.get("search")
        users = services.list_users(role=role, search=search)
        return Response(UserResponseSerializer(users, many=True).data)

    serializer = UserCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = services.create_user(serializer.validated_data)
    return Response(UserResponseSerializer(user).data, status=201)


@api_view(["GET", "PUT", "DELETE"])
@permission_classes([IsAdminRole])
def user_detail(request, user_id: int):
    if request.method == "GET":
        return Response(UserResponseSerializer(services.get_user(user_id)).data)
    if request.method == "PUT":
        serializer = UserUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = services.update_user(user_id, serializer.validated_data)
        return Response(UserResponseSerializer(user).data)
    # DELETE — کاربران ادمین حذف نمی‌شوند
    services.delete_user(user_id)
    return Response({"message": "کاربر حذف شد"})


@api_view(["PATCH"])
@permission_classes([IsAdminRole])
def toggle_user(request, user_id: int):
    user = services.toggle_user(user_id)
    return Response({"id": user.id, "is_active": user.is_active})


@api_view(["GET", "POST"])
@permission_classes([IsActiveUser])
def favorites_collection(request):
    """GET: محصولات علاقه‌مندی کاربر | POST {product_id}: افزودن به علاقه‌مندی‌ها."""
    if request.method == "GET":
        favorites = (Favorite.objects
                     .filter(user=request.user)
                     .select_related("product", "product__category")
                     .prefetch_related("product__attributes", "product__variations"))
        products = [f.product for f in favorites]
        return Response(ProductResponseSerializer(products, many=True).data)

    serializer = FavoriteCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    try:
        product = Product.objects.get(id=serializer.validated_data["product_id"])
    except Product.DoesNotExist:
        raise BusinessRuleError("محصول یافت نشد", 404)
    favorite, created = Favorite.objects.get_or_create(user=request.user, product=product)
    return Response(
        {"message": "به علاقه‌مندی‌ها اضافه شد" if created else "از قبل در علاقه‌مندی‌ها بود",
         "product_id": product.id, "favorited": True},
        status=201 if created else 200,
    )


@api_view(["DELETE"])
@permission_classes([IsActiveUser])
def favorite_detail(request, product_id: int):
    """حذف محصول از علاقه‌مندی‌ها."""
    deleted, _ = Favorite.objects.filter(user=request.user, product_id=product_id).delete()
    if not deleted:
        raise BusinessRuleError("این محصول در علاقه‌مندی‌های شما نیست", 404)
    return Response({"message": "از علاقه‌مندی‌ها حذف شد", "product_id": product_id, "favorited": False})
