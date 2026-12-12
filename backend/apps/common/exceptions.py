"""استثناهای مشترک — معادل HTTPException در FastAPI."""
from rest_framework.exceptions import APIException


class BusinessRuleError(APIException):
    """خطای قوانین کسب‌وکار (دسته‌بندی/سفارش/کاربر تکراری و…) با کد وضعیت دلخواه."""

    status_code = 400
    default_detail = "درخواست نامعتبر است"

    def __init__(self, detail: str | None = None, status_code: int = 400):
        self.status_code = status_code
        super().__init__(detail or self.default_detail)
