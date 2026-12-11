"""تاریخ شمسی (jalaali) — نسخهٔ پایتون همان الگوریتم‌های دکتریار."""
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

TZ = ZoneInfo("Asia/Tehran")

JMONTHS = ['', 'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
           'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند']

_G_D_M = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]


def g2j(gy: int, gm: int, gd: int):
    gy2 = gy + 1 if gm > 2 else gy
    days = (355666 + 365 * gy + (gy2 + 3) // 4 - (gy2 + 99) // 100 + (gy2 + 399) // 400 + gd + _G_D_M[gm - 1])
    jy = -1595 + 33 * (days // 12053)
    days %= 12053
    jy += 4 * (days // 1461)
    days %= 1461
    if days > 365:
        jy += (days - 1) // 365
        days = (days - 1) % 365
    if days < 186:
        jm = 1 + days // 31
        jd = 1 + days % 31
    else:
        jm = 7 + (days - 186) // 30
        jd = 1 + (days - 186) % 30
    return jy, jm, jd


def j2g(jy: int, jm: int, jd: int):
    jy += 1595
    days = (-355668 + 365 * jy + (jy // 33) * 8 + ((jy % 33) + 3) // 4 + jd
            + (0 if jm < 7 else (jm - 7) * 30 + 186) + ((jm - 1) * 31 if jm < 7 else 0))
    gy = 400 * (days // 146097)
    days %= 146097
    if days > 36524:
        days -= 1
        gy += 100 * (days // 36524)
        days %= 36524
        if days >= 365:
            days += 1
    gy += 4 * (days // 1461)
    days %= 1461
    if days > 365:
        gy += (days - 1) // 365
        days = (days - 1) % 365
    gd = days + 1
    leap = 29 if ((gy % 4 == 0 and gy % 100 != 0) or gy % 400 == 0) else 28
    sal = [0, 31, leap, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
    gm = 0
    while gd > sal[gm]:
        gd -= sal[gm]
        gm += 1
    return gy, gm, gd


def jmonths() -> list:
    return JMONTHS


_WEEKDAYS = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه']


def weekday_fa(ymd: str) -> str:
    d = datetime.strptime(ymd, '%Y-%m-%d')
    return _WEEKDAYS[int(d.strftime('%w'))]


def digits_to_fa(s) -> str:
    from .fa import digits_to_fa as _d2f
    return _d2f(s)


def date_label(ymd: str, with_year: bool = False) -> str:
    y, m, d = (int(x) for x in ymd.split('-'))
    jy, jm, jd = g2j(y, m, d)
    s = f"{weekday_fa(ymd)} {digits_to_fa(jd)} {JMONTHS[jm]}"
    if with_year:
        s += f" {digits_to_fa(jy)}"
    return s


def jdate_str(ymd: str) -> str:
    y, m, d = (int(x) for x in ymd.split('-'))
    jy, jm, jd = g2j(y, m, d)
    return f"{jy:04d}/{jm:02d}/{jd:02d}"


def now() -> datetime:
    return datetime.now(TZ)


def today() -> str:
    return now().strftime('%Y-%m-%d')


def add_days(ymd: str, n: int) -> str:
    d = datetime.strptime(ymd, '%Y-%m-%d').replace(tzinfo=TZ) + timedelta(days=int(n))
    return d.strftime('%Y-%m-%d')


def valid_ymd(s: str) -> bool:
    try:
        datetime.strptime(str(s or ''), '%Y-%m-%d')
        return True
    except ValueError:
        return False


def parse_date_token(s: str) -> str:
    """"1405/09/20" یا "2026-12-11" → Y-m-d میلادی (یا رشتهٔ خالی)."""
    from .fa import digits_to_en
    import re
    s = digits_to_en(str(s or '').strip())
    m = re.fullmatch(r"(\d{4})[/\-.](\d{1,2})[/\-.](\d{1,2})", s)
    if not m:
        return ''
    y, mo, d = int(m.group(1)), int(m.group(2)), int(m.group(3))
    if 1300 <= y <= 1500:
        if not (1 <= mo <= 12 and 1 <= d <= 31):
            return ''
        gy, gm, gd = j2g(y, mo, d)
        try:
            datetime(gy, gm, gd)
        except ValueError:
            return ''
        return f"{gy:04d}-{gm:02d}-{gd:02d}"
    if 1900 <= y <= 2100:
        try:
            datetime(y, mo, d)
        except ValueError:
            return ''
        return f"{y:04d}-{mo:02d}-{d:02d}"
    return ''
