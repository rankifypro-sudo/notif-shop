"""توابع کمکی فارسی: ارقام، نرمال‌سازی، توکن‌سازی (نسخهٔ پایتون کلاس‌های کمکی دکتریار)."""
import re

_FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹"
_AR_DIGITS = "٠١٢٣٤٥٦٧٨٩"
_EN_DIGITS = "0123456789"

_FA_TO_EN = {fa: en for fa, en in zip(_FA_DIGITS, _EN_DIGITS)}
_FA_TO_EN.update({ar: en for ar, en in zip(_AR_DIGITS, _EN_DIGITS)})
_EN_TO_FA = {en: fa for en, fa in zip(_EN_DIGITS, _FA_DIGITS)}


def digits_to_en(s) -> str:
    return "".join(_FA_TO_EN.get(ch, ch) for ch in str(s or ""))


def digits_to_fa(s) -> str:
    return "".join(_EN_TO_FA.get(ch, ch) for ch in str(s or ""))


_NORM_MAP = {
    "ي": "ی", "ى": "ی", "ئ": "ی", "ك": "ک", "ة": "ه", "ۀ": "ه",
    "أ": "ا", "إ": "ا", "آ": "ا", "ؤ": "و", "ـ": "",
    "\u200c": " ", "\u200d": "", "\u200f": "", "\u200e": "",
}

_DIACRITICS = re.compile(r"[\u064b-\u065f\u0670]")


def norm(s) -> str:
    """نرمال‌سازی برای تطبیق: ی/ک عربی، ارقام، نیم‌فاصله، اعراب، حروف کوچک."""
    s = str(s or "")
    for a, b in _NORM_MAP.items():
        s = s.replace(a, b)
    s = _DIACRITICS.sub("", s)
    s = digits_to_en(s)
    s = s.lower()
    return re.sub(r"\s+", " ", s).strip()


_STOPWORDS = [
    'و', 'در', 'به', 'از', 'که', 'این', 'اون', 'را', 'رو', 'با', 'برای', 'برا', 'است', 'هست',
    'من', 'شما', 'ایا', 'چه', 'چی', 'یک', 'یه', 'یا', 'هم', 'تا', 'بر', 'می', 'نمی', 'ها', 'های',
    'هر', 'همه', 'هیچ', 'بود', 'شد', 'شود', 'کنه', 'کنم', 'کرد', 'کنید', 'کنین', 'باید', 'میشه',
    'چطور', 'چگونه', 'چقدر', 'کجا', 'کی', 'اگه', 'اگر', 'ولی', 'اما', 'تو', 'ما', 'بعد', 'قبل',
    'خیلی', 'بسیار', 'دیگه', 'دیگر', 'نیز', 'باشه', 'باشد', 'دارد', 'داره', 'دارم', 'دارین',
    'دارید', 'میخوام', 'خواهم', 'لطفا', 'ممنون', 'سلام', 'درباره', 'مورد', 'راجع', 'بگو', 'بگید',
    'چیه', 'چیست', 'میخواستم', 'میشود', 'ببخشید',
]
_STOP = set(_STOPWORDS)


def stopwords() -> set:
    return _STOP


def stem(token: str) -> str:
    """ریشهٔ ساده: حذف «ها/های/ان/ات» و «ی» پایانی."""
    t = token
    length = len(t)
    if length > 5:
        for suf in ('های', 'ها', 'ان', 'ات'):
            if t.endswith(suf):
                t = t[:length - len(suf)]
                break
    if len(t) > 4 and t.endswith('ی'):
        t = t[:-1]
    return t


_TOKEN_CLEAN = re.compile(r"[^\w\s]+", re.UNICODE)


def tokens(s, keep_stop: bool = False) -> list:
    """توکن‌سازی برای جستجو (بدون کلمات ربط)."""
    s = norm(s)
    s = _TOKEN_CLEAN.sub(" ", s)
    out = []
    for p in s.split():
        if not keep_stop and p in _STOP:
            continue
        if len(p) < 2 and not p.isdigit():
            continue
        out.append(stem(p))
    return out


# هم‌معنی‌های رایج فروشگاه موبایل و لوازم جانبی
_SYNONYMS = {
    'گوشی': ['موبایل'], 'موبایل': ['گوشی'],
    'هندزفری': ['ایرفون', 'ایرپاد'], 'ایرفون': ['هندزفری'], 'ایرپاد': ['هندزفری'],
    'قاب': ['کاور', 'بامپر'], 'کاور': ['قاب'],
    'شارژر': ['شارژ', 'آداپتور'], 'آداپتور': ['شارژر'],
    'پاوربانک': ['شارژر قابل حمل'],
    'هزینه': ['قیمت', 'تعرفه', 'نرخ'], 'قیمت': ['هزینه', 'تعرفه', 'نرخ'], 'تعرفه': ['هزینه', 'قیمت'],
    'گارانتی': ['ضمانت', 'وارانتی'], 'ضمانت': ['گارانتی'],
    'اپل': ['iphone', 'آیفون'], 'iphone': ['اپل', 'آیفون'], 'آیفون': ['اپل', 'iphone'],
    'سامسونگ': ['galaxy', 'گلکسی'], 'galaxy': ['سامسونگ', 'گلکسی'], 'گلکسی': ['سامسونگ', 'galaxy'],
    'شیائومی': ['xiaomi', 'ردمی'], 'xiaomi': ['شیائومی', 'ردمی'],
    'هواوی': ['huawei'], 'huawei': ['هواوی'],
    'تبلت': ['tablet'], 'tablet': ['تبلت'],
    'ساعت هوشمند': ['اسمارت واچ'], 'اسمارت واچ': ['ساعت هوشمند'],
    'اصل': ['اورجینال', 'اصلن'], 'اورجینال': ['اصل', 'اورجينال'],
    'خرید': ['سفارش'], 'سفارش': ['خرید'],
    'ارسال': ['ارسال رایگان', 'پست'], 'پست': ['ارسال'],
}


def synonyms() -> dict:
    return _SYNONYMS


def expand_tokens(toks: list) -> list:
    out = list(toks)
    for t in toks:
        for s in _SYNONYMS.get(t, []):
            out.extend(tokens(s))
    # حذف تکراری با حفظ ترتیب
    seen = set()
    res = []
    for t in out:
        if t not in seen:
            seen.add(t)
            res.append(t)
    return res


def trunc(s, n) -> str:
    s = str(s or "")
    return s[:n] + "…" if len(s) > n else s


# تلفن
def norm_mobile(s) -> str:
    s = digits_to_en(s)
    s = re.sub(r"[^\d+]", "", s)
    if s.startswith("+98"):
        s = "0" + s[3:]
    elif s.startswith("0098"):
        s = "0" + s[4:]
    elif s.startswith("98") and len(s) == 12:
        s = "0" + s[2:]
    elif len(s) == 10 and s.startswith("9"):
        s = "0" + s
    return s if re.fullmatch(r"09\d{9}", s) else ""


_MOBILE_RE = re.compile(r"(?:\+98|0098|98|0)?9\d{9}")


def extract_mobile(text) -> str:
    t = re.sub(r"[\s\-]", "", digits_to_en(text))
    m = _MOBILE_RE.search(t)
    return norm_mobile(m.group(0)) if m else ""


def mask_phones(s) -> str:
    s = digits_to_en(s)
    return re.sub(r"(09\d{2})\d{4}(\d{3})", r"\1****\2", s)
