"""Offline structural audit. Run: python tests/check-site.py [public-directory].

Uses only Python's standard library. This does not replace browser, WCAG,
performance, legal, server header or production integration testing.
"""
from __future__ import annotations

from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import json
import re
import sys
import xml.etree.ElementTree as ET


ROOT = Path(__file__).resolve().parents[1]
PUBLIC = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / "public"
REQUIRED_PAGES = {
    "index.html", "about.html", "awards.html", "workshops.html", "showcase.html",
    "networking.html", "competition.html", "gallery.html", "contact.html", "privacy.html",
}
failures: list[str] = []
warnings: list[str] = []
checks = Counter()


def check(condition, message, group):
    checks[group] += 1
    if not condition:
        failures.append(message)


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path = path
        self.nodes = []
        self.text = []
        self.title_parts = []
        self.in_title = False
        self.raw = path.read_text(encoding="utf-8")
        self.feed(self.raw)

    def handle_starttag(self, tag, attrs):
        self.nodes.append((tag, dict(attrs)))
        if tag == "title":
            self.in_title = True

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False

    def handle_data(self, text):
        self.text.append(text)
        if self.in_title:
            self.title_parts.append(text)

    @property
    def ids(self):
        return [attrs["id"] for _, attrs in self.nodes if "id" in attrs]

    def find(self, tag=None, **attributes):
        return [attrs for node_tag, attrs in self.nodes
                if (tag is None or node_tag == tag)
                and all(attrs.get(key) == value for key, value in attributes.items())]


pages = {path.resolve(): Page(path) for path in sorted(PUBLIC.rglob("*.html"))}
check(PUBLIC.is_dir(), f"Missing public directory: {PUBLIC}", "Architecture")
check(REQUIRED_PAGES <= {page.path.name for page in pages.values()},
      "One or more required pages are missing", "Architecture")


def inspect_url(value, source, label):
    value = value.strip()
    if not value:
        check(False, f"{source.name}: empty {label}", "Local references")
        return
    parsed = urlsplit(value)
    if parsed.scheme or parsed.netloc:
        check(parsed.scheme not in {"javascript", "file", "vbscript"},
              f"{source.name}: unsafe URL scheme in {label}", "Security")
        if parsed.scheme in {"http", "https"} and parsed.netloc == "ahabawards.com":
            inspect_url((parsed.path or "/") + ("#" + parsed.fragment if parsed.fragment else ""), source, label)
        return
    relative = unquote(parsed.path)
    target = (PUBLIC / relative.lstrip("/") if relative.startswith("/")
              else source.parent / relative).resolve() if relative else source.resolve()
    if target.is_dir():
        target = target / "index.html"
    check(target.is_relative_to(PUBLIC.resolve()),
          f"{source.name}: reference escapes public root: {value}", "Security")
    check(target.is_file(), f"{source.name}: missing {label}: {value}", "Local references")
    if parsed.fragment and target.suffix.lower() == ".html" and target in pages:
        check(unquote(parsed.fragment) in pages[target].ids,
              f"{source.name}: missing fragment target: {value}", "Fragments and IDs")


titles = []
descriptions = []
for path, page in pages.items():
    name = path.name
    title = "".join(page.title_parts).strip()
    titles.append(title)
    description = page.find("meta", name="description")
    descriptions.append(description[0].get("content", "") if description else "")
    check(len(page.find("title")) == 1 and bool(title), f"{name}: one non-empty title required", "Metadata")
    check(len(description) == 1 and bool(description[0].get("content")), f"{name}: missing unique description", "Metadata")
    check(len(page.find("h1")) == 1, f"{name}: expected exactly one h1", "Semantics")
    check(len(page.find("main")) == 1, f"{name}: expected exactly one main", "Semantics")
    check(bool(page.find("html")) and bool(page.find("html")[0].get("lang")), f"{name}: missing document language", "Semantics")
    check(bool(page.find("meta", name="viewport")), f"{name}: missing viewport", "Metadata")
    check(bool(page.find("link", rel="icon")), f"{name}: missing favicon", "Metadata")
    for prop in ("og:type", "og:title", "og:description", "og:image"):
        check(bool(page.find("meta", property=prop)), f"{name}: missing {prop}", "Metadata")
    check(bool(page.find("meta", name="twitter:card")), f"{name}: missing social card", "Metadata")
    duplicate_ids = [key for key, count in Counter(page.ids).items() if count > 1]
    check(not duplicate_ids, f"{name}: duplicate IDs: {duplicate_ids}", "Fragments and IDs")
    check(any(a.get("href") == "#main" for a in page.find("a")), f"{name}: missing skip link", "Semantics")
    for tag, attrs in page.nodes:
        for attribute in ("href", "src", "poster", "data-full"):
            if attribute in attrs:
                inspect_url(attrs[attribute], path, attribute)
        if attrs.get("property") == "og:image":
            inspect_url(attrs.get("content", ""), path, "social image")
        for candidate in attrs.get("srcset", "").split(","):
            if candidate.strip():
                inspect_url(candidate.strip().split()[0], path, "srcset")
        for attribute in ("aria-controls", "aria-describedby", "aria-labelledby"):
            for target in attrs.get(attribute, "").split():
                check(target in page.ids, f"{name}: {attribute} refers to missing #{target}", "Fragments and IDs")
        if tag == "label" and attrs.get("for"):
            check(attrs["for"] in page.ids, f"{name}: label refers to missing #{attrs['for']}", "Semantics")
        if tag == "img":
            check("alt" in attrs, f"{name}: image has no alt attribute", "Semantics")
            if attrs.get("id") != "lightbox-image":
                check(bool(attrs.get("width")) and bool(attrs.get("height")),
                      f"{name}: image lacks dimensions: {attrs.get('src')}", "Media")
        if tag == "script":
            check(bool(attrs.get("src")), f"{name}: inline script found", "Security")
            check("defer" in attrs, f"{name}: script is not deferred", "Performance structure")
        for key in attrs:
            check(not key.lower().startswith("on"), f"{name}: inline event handler {key}", "Security")
    text = " ".join(page.text)
    for private in ("SOW_Website", "Entity Solutions", "Armugam Holdings"):
        check(private.casefold() not in text.casefold(), f"{name}: private supplier/source text exposed: {private}", "Privacy boundary")
    visitor_text = text + " " + " ".join(
        value or "" for _, attrs in page.nodes for key, value in attrs.items()
        if key in {"alt", "aria-label", "title", "data-caption"}
    )
    check(not re.search(r"\bAI[\s-]*generated\b", visitor_text, re.I),
          f"{name}: AI-generated label remains in visitor-facing text", "Approved identity")
    check(not re.search(r"\bCrown\s*(?:&|and)\s*Culture\b", visitor_text, re.I),
          f"{name}: replaced Crown & Culture identity remains in visitor-facing text", "Approved identity")

check(len(titles) == len(set(titles)), "Page titles are not unique", "Metadata")
check(len(descriptions) == len(set(descriptions)), "Page descriptions are not unique", "Metadata")

for css in PUBLIC.rglob("*.css"):
    text = css.read_text(encoding="utf-8")
    for raw in re.findall(r"url\(\s*(['\"]?)(.*?)\1\s*\)", text, re.S):
        if raw[1].strip().startswith("data:"):
            continue
        inspect_url(raw[1], css, "CSS asset")

for path in PUBLIC.rglob("*"):
    if not path.is_file():
        continue
    check(path.suffix.lower() not in {".pdf", ".doc", ".docx", ".ppt", ".pptx", ".xlsx", ".py", ".md", ".zip"},
          f"Development or supplied document in public root: {path.relative_to(PUBLIC)}", "Privacy boundary")
    check(path.name.lower() not in {"agents.md", ".env", "sow_website.pdf", "package.json", "package-lock.json"},
          f"Private/development file in public root: {path.name}", "Privacy boundary")
    check(not any(part.lower() in {"references", ".git", ".aws", ".codex", "node_modules"} for part in path.relative_to(PUBLIC).parts),
          f"Private directory exposed: {path.relative_to(PUBLIC)}", "Privacy boundary")

try:
    settings = json.loads((PUBLIC / "data/site.json").read_text(encoding="utf-8"))
    content = json.loads((PUBLIC / "data/content.json").read_text(encoding="utf-8"))
    check(isinstance(settings.get("brand"), dict) and bool(settings["brand"].get("name")), "Missing central brand settings", "Content structure")
    check(settings.get("brand", {}).get("name") == "AHABA Awards", "Central brand must use the approved AHABA Awards identity", "Approved identity")
    check(content.get("settingsSource") == "site.json", "Content schema does not reference central settings", "Content structure")
    for key in ("brand", "contact"):
        schema = content.get("schemas", {}).get(key, {})
        check(schema.get("source") == "site.json", f"{key} schema is not centralised", "Content structure")
        check(set(schema.get("fields", [])) <= set(settings.get(key, {})), f"{key} schema fields differ from actual settings", "Content structure")
    required_schemas = {"event", "award", "awardCategory", "nominee", "winner", "workshop", "masterclass", "speaker", "competition", "competitionCategory", "galleryItem"}
    check(required_schemas <= set(content.get("schemas", {})), "Missing reusable content schemas", "Content structure")
    for key in ("events", "awards", "awardCategories", "nominees", "winners", "workshops", "masterclasses", "speakers", "competitions", "competitionCategories", "galleryItems"):
        check(isinstance(content.get(key), list), f"Content collection is not a list: {key}", "Content structure")
    origin = settings.get("seo", {}).get("productionOrigin")
    indexable = settings.get("seo", {}).get("indexable")
    if not indexable:
        for page in pages.values():
            robots = page.find("meta", name="robots")
            check(bool(robots) and "noindex" in robots[0].get("content", ""), f"{page.path.name}: staging noindex missing", "Staging SEO")
        check("Disallow: /" in (PUBLIC / "robots.txt").read_text(encoding="utf-8"), "Staging robots.txt is not protected", "Staging SEO")
    if not origin:
        check(indexable is False, "Unconfirmed domain must remain non-indexable", "Staging SEO")
        for page in pages.values():
            check(not page.find("link", rel="canonical"), f"{page.path.name}: unconfirmed canonical URL", "Staging SEO")
        warnings.append("Staging Open Graph image URLs are relative until the approved production origin is configured; public social previews are not verified.")
    else:
        check(origin == "https://ahabawards.com", "Approved production origin must be https://ahabawards.com", "Approved identity")
        for page in pages.values():
            for image in page.find("meta", property="og:image"):
                image_url = image.get("content", "")
                check(image_url.startswith(origin.rstrip("/") + "/"), f"{page.path.name}: social image does not use the approved absolute origin", "Metadata")
            canonical = page.find("link", rel="canonical")
            check(bool(canonical) and canonical[0].get("href", "").startswith(origin.rstrip("/") + "/"), f"{page.path.name}: canonical does not use the approved absolute origin", "Metadata")
    endpoint = settings.get("contact", {}).get("formEndpoint")
    contact = pages.get((PUBLIC / "contact.html").resolve())
    if endpoint is None:
        check(bool(contact) and "nothing will be sent" in contact.raw.lower(), "Contact page does not explain unconnected form", "Truthful form")
        check(bool(contact) and any("disabled" in button for button in contact.find("button", type="submit")), "No-JS submission is not disabled", "Truthful form")
    elif endpoint == "https://api.web3forms.com/submit":
        form_nodes = contact.find("form", id="enquiry-form") if contact else []
        form_node = form_nodes[0] if form_nodes else {}
        check(form_node.get("action") == endpoint, "Contact form action does not match the approved Web3Forms endpoint", "Web3Forms integration")
        check(form_node.get("method", "").upper() == "POST", "Contact form must submit using POST", "Web3Forms integration")
        check(form_node.get("enctype") == "multipart/form-data", "Contact form must use multipart encoding for images", "Web3Forms integration")
        key = contact.find("input", name="access_key", type="hidden") if contact else []
        check(bool(key) and bool(re.fullmatch(r"[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}", key[0].get("value", ""), re.I)), "Web3Forms public access key is missing or malformed", "Web3Forms integration")
        check(bool(key) and key[0].get("value") == settings["contact"].get("web3formsAccessKey"), "Rendered Web3Forms key differs from central settings", "Web3Forms integration")
        check(settings["contact"].get("attachmentMaxBytes") == 5_000_000 and settings["contact"].get("attachmentsEnabled") is True, "Attachment configuration differs from the approved enabled 5 MB limit", "Web3Forms integration")
        name_field = contact.find("input", id="fullName", name="name") if contact else []
        check(bool(name_field), "Full-name input must retain #fullName with name=name", "Web3Forms integration")
        image_fields = contact.find("input", id="attachment", name="attachment", type="file") if contact else []
        check(bool(image_fields), "Image attachment input is missing", "Web3Forms integration")
        if image_fields:
            check(set(image_fields[0].get("accept", "").split(",")) == {"image/jpeg", "image/png", "image/webp"}, "Image accept list differs from the supported formats", "Web3Forms integration")
            check("multiple" not in image_fields[0], "Image input must accept only one attachment", "Web3Forms integration")
        check(bool(contact and contact.find("input", name="botcheck")), "Spam honeypot is missing", "Web3Forms integration")
        privacy_field = contact.find("input", id="privacy", type="checkbox") if contact else []
        check(bool(privacy_field) and "required" in privacy_field[0], "Explicit privacy acknowledgement is not required", "Web3Forms integration")
        check(bool(contact) and any("disabled" in button for button in contact.find("button", type="submit")), "No-JS submission must remain disabled until image validation is available", "Web3Forms integration")
        check(bool(contact and contact.find("p", id="form-status", role="status")), "Submission status region is missing", "Web3Forms integration")
        check(bool(contact) and "5,000,000" in contact.raw, "The decimal 5 MB image limit must be explained", "Web3Forms integration")
        policy = pages.get((PUBLIC / "privacy.html").resolve())
        check(bool(policy) and "Web3Forms" in policy.raw, "Privacy draft does not identify the form processor", "Web3Forms integration")
        headers = (PUBLIC / "_headers").read_text(encoding="utf-8")
        csp = next((line.strip() for line in headers.splitlines() if line.strip().startswith("Content-Security-Policy:")), "")
        for directive in ("connect-src", "form-action"):
            rule = re.search(rf"(?:^|;)\s*{directive}\s+([^;]+)", csp.partition(":")[2])
            check(bool(rule) and "https://api.web3forms.com" in rule[1], f"CSP {directive} does not permit Web3Forms", "Web3Forms integration")
        warnings.append("Web3Forms is configured and the user confirmed attachment support. Source checks do not verify live delivery, recipient inbox, service quotas or provider-side rejection.")
    else:
        check(False, "Unexpected enquiry submission endpoint requires an explicit integration review", "Web3Forms integration")
    ET.parse(PUBLIC / "sitemap.xml")
    checks["Sitemap XML"] += 1
except (OSError, ValueError, ET.ParseError) as error:
    check(False, f"Structured data could not be parsed: {error}", "Content structure")

for js in PUBLIC.rglob("*.js"):
    text = js.read_text(encoding="utf-8")
    check(not re.search(r"\b(localStorage|indexedDB)\b", text), f"Unapproved browser persistence present in {js.name}; review privacy", "Security")
    check(js.name in {"motion.js", "transitions.js"} or not re.search(r"\bsessionStorage\b", text), f"Session storage is permitted only for non-personal motion/intro preferences, not {js.name}", "Security")
    check(not re.search(r"\b(eval|Function)\s*\(", text), f"Dynamic code execution present in {js.name}", "Security")
    check(not re.search(r"\.innerHTML\s*=|insertAdjacentHTML\s*\(", text), f"HTML injection sink present in {js.name}", "Security")

print(f"Audited {len(pages)} HTML pages and {sum(checks.values())} structural checks.")
for group, count in sorted(checks.items()):
    print(f"  {group}: {count} checks")
for failure in failures:
    print(f"FAIL: {failure}")
for warning in warnings:
    print(f"WARN: {warning}")
print(f"Result: {'FAIL' if failures else 'PASS'} ({len(failures)} failures, {len(warnings)} warnings)")
print("Limit: source audit only; browser, performance, production delivery and human review are separate.")
raise SystemExit(1 if failures else 0)
