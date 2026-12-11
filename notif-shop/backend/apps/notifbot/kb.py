"""پایگاه دانش نوتیف بات: محتوای فروشگاه (محصولات، بلاگ، صفحات) را تکه‌تکه ذخیره می‌کند."""
import hashlib
import logging
import math
import re

from .fa import tokens, expand_tokens, norm, trunc
from .models import KBChunk

logger = logging.getLogger("notifbot.kb")

CHUNK = 750

_HTML_TAG = re.compile(r"<[^>]+>")
_SCRIPT = re.compile(r"<(script|style)[^>]*>.*?</\1>", re.S | re.I)
_WS = re.compile(r"[ \t\u00a0]+")
_NL = re.compile(r"\n{2,}")


def html_to_text(html: str) -> str:
    text = _SCRIPT.sub(" ", str(html or ""))
    text = re.sub(r"</(p|div|h[1-6]|li|br|tr)>", "\n", text, flags=re.I)
    text = re.sub(r"<br\s*/?>", "\n", text, flags=re.I)
    text = _HTML_TAG.sub(" ", text)
    import html as html_lib
    text = html_lib.unescape(text)
    text = _WS.sub(" ", text)
    text = _NL.sub("\n", text)
    return text.strip()


def chunk(title: str, text: str) -> list:
    paras = [p.strip() for p in str(text or "").split("\n") if p and p.strip()]
    chunks, cur = [], ""
    for p in paras:
        while len(p) > CHUNK * 1.6:
            cut = p.rfind(" ", 0, CHUNK)
            if cut < 200:
                cut = CHUNK
            if cur:
                chunks.append(cur)
                cur = ""
            chunks.append(p[:cut])
            p = p[cut:].strip()
        if cur and len(cur + " " + p) > CHUNK:
            chunks.append(cur)
            cur = p
        else:
            cur = p if not cur else cur + "\n" + p
    if cur:
        chunks.append(cur)
    return chunks


def _insert(post_id: int, post_type: str, title: str, url: str, idx: int, content: str, hash_: str):
    tok = tokens(title + " " + content)
    ttok = tokens(title)
    KBChunk.objects.create(
        post_id=int(post_id),
        source="post" if post_id else "manual",
        post_type=post_type,
        title=title[:255],
        url=url[:500],
        chunk_idx=int(idx),
        content=content,
        tokens=" " + " ".join(tok) + " ",
        title_tokens=" " + " ".join(ttok) + " ",
        tlen=max(1, len(tok)),
        content_hash=hash_,
    )


def index_item(post_id: int, post_type: str, title: str, text: str, url: str, modified_marker: str = ""):
    title = re.sub(r"\s+", " ", str(title or "")).strip()
    text = html_to_text(text) if "<" in str(text or "") else str(text or "").strip()
    hash_ = hashlib.md5(f"{title}|{text}|{modified_marker}".encode("utf-8")).hexdigest()
    existing = KBChunk.objects.filter(post_id=post_id).only("content_hash").first()
    if existing and existing.content_hash == hash_:
        return
    KBChunk.objects.filter(post_id=post_id).delete()
    if len(text) < 25:
        text = title
    for i, part in enumerate(chunk(title, text)):
        _insert(post_id, post_type, title, url, i, part, hash_)


def remove_post(post_id: int):
    KBChunk.objects.filter(post_id=post_id).delete()


def reindex_manual():
    """اطلاعات فروشگاه + متن دانش دستی به‌عنوان دانش."""
    from . import settings as ns
    KBChunk.objects.filter(post_id=0).delete()
    store_name = ns.get_str("notifbot_store_name")
    address = ns.get_str("notifbot_address")
    phone = ns.get_str("notifbot_phone")
    wa = ns.get_str("notifbot_whatsapp")
    hours = ns.get_str("notifbot_hours_text")
    info = []
    if store_name:
        info.append(f"نام فروشگاه: {store_name}.")
    if address:
        info.append(f"آدرس فروشگاه: {address}.")
    if phone:
        info.append(f"تلفن فروشگاه: {phone}." + (f" واتساپ: {wa}." if wa else ""))
    if hours:
        info.append(f"ساعت کاری: {hours}")
    if info:
        _insert(0, "info", "اطلاعات تماس و آدرس فروشگاه", "/", 0, "\n".join(info), hashlib.md5("|".join(info).encode()).hexdigest())
    manual = ns.get_str("notifbot_kb_manual")
    if manual:
        for i, block in enumerate(re.split(r"\n\s*\n", manual)):
            block = block.strip()
            if not block:
                continue
            first = block.splitlines()[0].strip()
            _insert(0, "manual", trunc(first, 70), "", i + 1, block, hashlib.md5(block.encode()).hexdigest())


def _product_text(p) -> str:
    parts = [p.name or ""]
    parts.append(getattr(p, "full_description", "") or getattr(p, "description", "") or "")
    try:
        specs = p.specs or []
        spec_txt = "؛ ".join(f"{s.get('name')}: {s.get('value')}" for s in specs if isinstance(s, dict) and s.get("name"))
        if spec_txt:
            parts.append("مشخصات: " + spec_txt)
    except Exception:
        pass
    try:
        price = p.price
        if price:
            from .fa import digits_to_fa
            parts.append(f"قیمت: {digits_to_fa(format(int(price), ','))} تومان")
    except Exception:
        pass
    return "\n".join(x for x in parts if x)


def sync_products() -> int:
    from apps.products.models import Product
    n = 0
    for p in Product.objects.all().iterator():
        if not getattr(p, "is_active", True):
            continue
        if getattr(p, "status", "published") != "published":
            continue
        slug = getattr(p, "slug", "") or ""
        url = f"/products/{slug}" if slug else "/products"
        modified = str(getattr(p, "updated_at", "") or getattr(p, "id", ""))
        index_item(p.id, "product", p.name or "محصول", _product_text(p), url, modified)
        n += 1
    return n


def sync_blog() -> int:
    from apps.blog.models import BlogPost
    n = 0
    for post in BlogPost.objects.all().iterator():
        if not getattr(post, "is_published", False):
            continue
        slug = getattr(post, "slug", "") or ""
        url = f"/blog/{slug}" if slug else "/blog"
        title = getattr(post, "title", "") or ""
        body = getattr(post, "content", "") or ""
        modified = str(getattr(post, "updated_at", "") or getattr(post, "id", ""))
        index_item(post.id, "blog", title, f"{getattr(post, 'excerpt', '')}\n{body}", url, modified)
        n += 1
    return n


def sync_all() -> dict:
    from . import settings as ns
    result = {"products": 0, "blog": 0}
    if ns.get_bool("notifbot_include_products", True):
        try:
            result["products"] = sync_products()
        except Exception as exc:
            logger.exception("sync products failed: %s", exc)
    if ns.get_bool("notifbot_include_blog", True):
        try:
            result["blog"] = sync_blog()
        except Exception as exc:
            logger.exception("sync blog failed: %s", exc)
    reindex_manual()
    result["stats"] = stats()
    return result


def stats() -> dict:
    from django.db.models import Count, Max
    agg = KBChunk.objects.aggregate(n=Count("id"), last=Max("updated_at"))
    posts = KBChunk.objects.filter(post_id__gt=0).values("post_id").distinct().count()
    return {
        "chunks": agg["n"] or 0,
        "posts": posts,
        "last": agg["last"].isoformat() if agg["last"] else "",
    }


def list_items(limit: int = 300):
    from django.db.models import Count, Max
    rows = (
        KBChunk.objects.values("post_id", "post_type", "title", "url")
        .annotate(chunks=Count("id"), updated_at=Max("updated_at"))
        .order_by("-updated_at")[:limit]
    )
    return list(rows)


def search(query: str, k: int = 5) -> list:
    """BM25 ساده روی تکه‌ها. خروجی: لیست دیکشنری ردیف‌ها با score، مرتب نزولی."""
    qt = expand_tokens(tokens(query))
    if not qt:
        return []
    docs = list(KBChunk.objects.only("id", "tokens", "title_tokens", "tlen", "title", "url", "content", "post_id", "post_type"))
    n = len(docs)
    if n == 0:
        return []
    avg = max(1.0, sum(d.tlen for d in docs) / n)
    k1, b = 1.4, 0.72
    df = {w: 0 for w in qt}
    tf = {}
    for d in docs:
        row = {}
        for w in qt:
            c = d.tokens.count(" " + w + " ")
            if c:
                df[w] += 1
                row[w] = c
        if row:
            tf[d.id] = row
    orig = set(tokens(query))
    scored = []
    for d in docs:
        s = 0.0
        hits = 0
        row = tf.get(d.id, {})
        for w, f in row.items():
            hits += 1
            idf = math.log(1 + (n - df[w] + 0.5) / (df[w] + 0.5))
            w_boost = 1.0 if w in orig else 0.55
            s += w_boost * idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + b * (d.tlen / avg))))
            if d.title_tokens.count(" " + w + " ") > 0:
                s += 1.6 * w_boost * idf
        if s > 0:
            coverage = hits / max(1, len(orig))
            scored.append((d, s * (0.6 + 0.4 * min(1.0, coverage))))
    if not scored:
        return []
    scored.sort(key=lambda x: x[1], reverse=True)
    out = []
    for d, s in scored[: max(1, int(k))]:
        out.append({
            "id": d.id, "post_id": d.post_id, "post_type": d.post_type,
            "title": d.title, "url": d.url, "content": d.content, "score": s,
        })
    return out
