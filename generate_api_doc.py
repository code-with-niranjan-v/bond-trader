from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.section import WD_SECTION_START
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

BASE = "http://20.41.220.186/REMIC/api/api"


def shade_cell(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), fill)
    tc_pr.append(shd)


def set_cell_text(cell, text, bold=False, color=None, size=9):
    cell.text = ""
    p = cell.paragraphs[0]
    p.paragraph_format.space_after = Pt(0)
    r = p.add_run(str(text))
    r.bold = bold
    r.font.size = Pt(size)
    if color:
        r.font.color.rgb = RGBColor(*color)
    cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.TOP


def set_table_borders(table, color="B7C9D3"):
    tbl = table._tbl
    tbl_pr = tbl.tblPr
    borders = tbl_pr.first_child_found_in("w:tblBorders")
    if borders is None:
        borders = OxmlElement("w:tblBorders")
        tbl_pr.append(borders)
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        tag = "w:" + edge
        element = borders.find(qn(tag))
        if element is None:
            element = OxmlElement(tag)
            borders.append(element)
        element.set(qn("w:val"), "single")
        element.set(qn("w:sz"), "4")
        element.set(qn("w:color"), color)


def add_title(doc, text, level=1):
    p = doc.add_paragraph(style=f"Heading {level}")
    p.add_run(text)
    return p


def add_info_table(doc, rows):
    table = doc.add_table(rows=0, cols=2)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    table.columns[0].width = Inches(1.7)
    table.columns[1].width = Inches(5.8)
    set_table_borders(table)
    for index, (label, value) in enumerate(rows):
        cells = table.add_row().cells
        set_cell_text(cells[0], label, bold=True, color=(19, 42, 54), size=9)
        set_cell_text(cells[1], value, size=9)
        shade_cell(cells[0], "E6F7F5")
    doc.add_paragraph()
    return table


def add_endpoint(doc, category, name, method, logical_path, actual_path, parameters,
                 body_description="No request body.", example_bodies=None,
                 response="JSON response; structure depends on the requested resource or formula."):
    add_title(doc, name, 2)

    add_info_table(doc, [
        ("Category", category),
        ("HTTP method", method),
        ("Logical endpoint", logical_path),
        ("Actual endpoint", actual_path),
        ("Request body", body_description),
        ("Response", response),
    ])

    if parameters:
        p = doc.add_paragraph()
        r = p.add_run("Parameters")
        r.bold = True
        r.font.color.rgb = RGBColor(19, 42, 54)

        table = doc.add_table(rows=1, cols=5)
        table.alignment = WD_TABLE_ALIGNMENT.CENTER
        table.autofit = False
        set_table_borders(table)
        headers = ["Name", "Location", "Type", "Required", "Description"]
        for i, header in enumerate(headers):
            set_cell_text(table.rows[0].cells[i], header, bold=True, color=(255, 255, 255), size=8)
            shade_cell(table.rows[0].cells[i], "0D9488")
        for row in parameters:
            cells = table.add_row().cells
            for i, value in enumerate(row):
                set_cell_text(cells[i], value, size=8)
                if len(table.rows) % 2 == 1:
                    shade_cell(cells[i], "F4FAF9")
        doc.add_paragraph()

    p = doc.add_paragraph()
    r = p.add_run("Two Examples")
    r.bold = True
    r.font.color.rgb = RGBColor(19, 42, 54)

    for index, example in enumerate(example_bodies or [{}, {}], start=1):
        table = doc.add_table(rows=0, cols=2)
        table.alignment = WD_TABLE_ALIGNMENT.CENTER
        table.autofit = False
        table.columns[0].width = Inches(1.7)
        table.columns[1].width = Inches(5.8)
        set_table_borders(table)

        url = actual_path
        if isinstance(example, dict) and example.get("url"):
            url = example["url"]

        rows = [
            ("Example", str(index)),
            ("HTTP request", f"{method} {url}"),
        ]
        if method == "POST":
            rows += [("Headers", "Content-Type: application/json\nAccept: application/json")]

        body = None
        if isinstance(example, dict):
            body = example.get("body")
        if body is not None:
            import json
            rows.append(("Request body", json.dumps(body, indent=2)))

        if isinstance(example, dict) and example.get("response"):
            import json
            rows.append(("Sample response", json.dumps(example["response"], indent=2)))

        for label, value in rows:
            cells = table.add_row().cells
            set_cell_text(cells[0], label, bold=True, color=(19, 42, 54), size=8)
            set_cell_text(cells[1], value, size=8)
            shade_cell(cells[0], "E6F7F5")
        doc.add_paragraph()


doc = Document()
section = doc.sections[0]
section.top_margin = Inches(0.65)
section.bottom_margin = Inches(0.65)
section.left_margin = Inches(0.65)
section.right_margin = Inches(0.65)

styles = doc.styles
styles["Normal"].font.name = "Aptos"
styles["Normal"].font.size = Pt(9)
styles["Heading 1"].font.name = "Aptos Display"
styles["Heading 1"].font.color.rgb = RGBColor(19, 42, 54)
styles["Heading 2"].font.name = "Aptos Display"
styles["Heading 2"].font.color.rgb = RGBColor(13, 148, 136)

header = section.header.paragraphs[0]
header.alignment = WD_ALIGN_PARAGRAPH.RIGHT
header.add_run("Bond Trader API Documentation").bold = True

footer = section.footer.paragraphs[0]
footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
footer.add_run("Bond Trader | API Reference")

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("Bond Trader API Documentation")
r.bold = True
r.font.size = Pt(22)
r.font.color.rgb = RGBColor(19, 42, 54)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("Endpoint, Parameter, Request, and Example Reference")
r.font.size = Pt(11)
r.font.color.rgb = RGBColor(107, 127, 140)

add_title(doc, "1. API Configuration", 1)
add_info_table(doc, [
    ("Base URL", BASE),
    ("Protocol", "HTTP"),
    ("Primary data format", "application/json"),
    ("Frontend origin", "Vite React development: http://localhost:5173 or configured server origin"),
    ("Authentication", "No authentication was found in the frontend implementation"),
])

add_title(doc, "2. Shared Conventions", 1)
add_info_table(doc, [
    ("Percent values", "Use percentage units unless a field explicitly says fraction. Example: 5.5 means 5.5%."),
    ("Fraction values", "CPR/SMM/factor fields may use fractional values such as 0.06 or 0.005143."),
    ("Money values", "Send numbers without commas or currency symbols."),
    ("Identifiers", "URL path values must be URL encoded by the client."),
    ("Success", "HTTP 200 or a successful HTTP 2xx response."),
    ("Error", "Use detail or message fields in the response body."),
])

add_title(doc, "3. Deal and Metadata Endpoints", 1)

add_endpoint(doc, "Deals", "List deals", "GET", "/api/deals", BASE + "/deals", [],
            example_bodies=[{"url": BASE + "/deals", "response": [{"deal_id":"5502OC","series_name":"Example REMIC Series","group_count":3}]}, {"url": BASE + "/deals", "response": [{"deal_id":"1234XY","series_name":"Second REMIC Series","group_count":2}]}])

add_endpoint(doc, "Deals", "List deals from database fallback", "GET", "/api/db/deals", BASE + "/db/deals", [],
            example_bodies=[{"url": BASE + "/db/deals", "response": [{"deal_id":"5502OC","deal_name":"Example REMIC"}]}, {"url": BASE + "/db/deals", "response": [{"deal_id":"1234XY","deal_name":"Second REMIC"}]}])

add_endpoint(doc, "Groups", "List groups for a deal", "GET", "/api/deal/{dealId}/groups", BASE + "/deal/{dealId}/groups",
            [("dealId","Path","string","Yes","Deal identifier")],
            example_bodies=[{"url": BASE + "/deal/5502OC/groups", "response":[{"group_number":1,"group_collat_size":100000000}]}, {"url": BASE + "/deal/1234XY/groups", "response":[{"group_number":2,"group_collat_size":75000000}]}])

add_endpoint(doc, "Tranches", "List tranches in a group", "GET", "/api/deal/{dealId}/group/{groupNumber}/tranches", BASE + "/deal/{dealId}/group/{groupNumber}/tranches",
            [("dealId","Path","string","Yes","Deal identifier"),("groupNumber","Path","string/integer","Yes","Group identifier")],
            example_bodies=[{"url": BASE + "/deal/5502OC/group/1/tranches", "response":[{"tranche_name":"A1","balance":5000000,"coupon_pct":5.25,"prin_type":"PAC","int_type":"FIXED"}]}, {"url": BASE + "/deal/1234XY/group/2/tranches", "response":[{"tranche_name":"Z","balance":800000,"coupon_pct":4.75,"prin_type":"ACCRUAL","int_type":"Z"}]}])

add_endpoint(doc, "Pools", "List collateral pools in a group", "GET", "/api/deal/{dealId}/group/{groupNumber}/pools", BASE + "/deal/{dealId}/group/{groupNumber}/pools",
            [("dealId","Path","string","Yes","Deal identifier"),("groupNumber","Path","string/integer","Yes","Group identifier")],
            example_bodies=[{"url": BASE + "/deal/5502OC/group/1/pools", "response":[{"pool_id":"P1","balance":25000000,"wac_pct":6.2,"remaining_term":327}]}, {"url": BASE + "/deal/1234XY/group/2/pools", "response":[{"pool_id":"P2","balance":18000000,"wac_pct":5.95,"remaining_term":300}]}])

add_endpoint(doc, "Tranches", "List all tranches for a deal", "GET", "/api/db/deals/{dealId}/tranches", BASE + "/db/deals/{dealId}/tranches",
            [("dealId","Path","string","Yes","Deal identifier")],
            example_bodies=[{"url": BASE + "/db/deals/5502OC/tranches", "response":[{"tranche_name":"A1","orig_bal":"25,000,000.00","balance":24000000,"coupon_pct":5.25}]}, {"url": BASE + "/db/deals/1234XY/tranches", "response":[{"tranche_name":"Z","orig_bal":"800,000.00","balance":800000,"coupon_pct":4.75}]}])

add_endpoint(doc, "Schedules", "Get class balances schedule", "GET", "/api/db/deals/{dealId}/balances-schedules?class_name={className}", BASE + "/db/deals/{dealId}/balances-schedules?class_name={className}",
            [("dealId","Path","string","Yes","Deal identifier"),("class_name","Query","string","Yes","Exact tranche/class name")],
            example_bodies=[{"url": BASE + "/db/deals/5502OC/balances-schedules?class_name=A1", "response":[{"month_index":0,"class_name":"A1","payment_date":"2025-01-25","targeted_balance":5000000}]}, {"url": BASE + "/db/deals/1234XY/balances-schedules?class_name=Z", "response":[{"month_index":0,"class_name":"Z","payment_date":"2025-01-25","targeted_balance":800000}]}])

add_endpoint(doc, "Schedules", "Get targeted balances fallback", "GET", "/api/prepayment/targeted-balances?deal={dealId}&class={className}", BASE + "/prepayment/targeted-balances?deal={dealId}&class={className}",
            [("deal","Query","string","Yes","Deal identifier"),("class","Query","string","Yes","Tranche/class name")],
            example_bodies=[{"url": BASE + "/prepayment/targeted-balances?deal=5502OC&class=A1", "response":{"schedule":[{"month_index":0,"targeted_balance":5000000}]}}, {"url": BASE + "/prepayment/targeted-balances?deal=1234XY&class=Z", "response":{"schedule":[{"month_index":0,"targeted_balance":800000}]}}])

add_endpoint(doc, "Schedules", "Get balances-schedule summary", "GET", "/api/db/deals/{dealId}/balances-schedules/summary", BASE + "/db/deals/{dealId}/balances-schedules/summary",
            [("dealId","Path","string","Yes","Deal identifier")],
            example_bodies=[{"url": BASE + "/db/deals/5502OC/balances-schedules/summary", "response":{"classes":["A1","A2","Z"],"groups":["1","2"],"schedules":[{"class_name":"A1"}]}}, {"url": BASE + "/db/deals/1234XY/balances-schedules/summary", "response":{"classes":["A1","Z"],"groups":["1"],"schedules":[{"class_name":"Z"}]}}])

add_title(doc, "4. Cashflow and Projection Endpoints", 1)

add_endpoint(doc, "Cashflow", "Run cashflow projection", "POST", "/api/cashflow/run", BASE + "/cashflow/run",
            [("deal","Body","string","Yes","Deal identifier"),("group","Body","string/integer","Recommended","Group identifier"),("psa","Body","number","Recommended","PSA speed"),("mode","Body","string","Recommended","Projection mode"),("months","Body","integer","Recommended","Projection periods")],
            "JSON object containing deal, group, psa, mode, and months.",
            [{"body":{"deal":"5502OC","group":1,"psa":100,"mode":"pricing","months":12},"response":{"schedule":[{"month":1,"beginning_bal":25000000,"ending_balance":24873000}]}}, {"body":{"deal":"1234XY","group":2,"psa":150,"mode":"pricing","months":360},"response":{"schedule":[{"month":1,"beginning_bal":18000000,"ending_balance":17870000}]}}])

add_endpoint(doc, "Cashflow", "Run schedule projection fallback", "POST", "/api/schedule", BASE + "/schedule",
            [("deal","Body","string","Yes","Deal identifier"),("group","Body","string/integer","Recommended","Group identifier"),("psa","Body","number","Recommended","PSA speed"),("mode","Body","string","Recommended","Projection mode"),("months","Body","integer","Recommended","Projection periods")],
            "JSON object containing deal, group, psa, mode, and months.",
            [{"body":{"deal":"5502OC","group":1,"psa":100,"mode":"pricing","months":1},"response":{"schedule":[{"month":1,"beginning_bal":25000000,"ending_balance":24873000}]}}, {"body":{"deal":"1234XY","group":2,"psa":150,"mode":"pricing","months":360},"response":{"schedule":[{"month":1,"beginning_bal":18000000,"ending_balance":17870000}]}}])

add_title(doc, "5. Cashflow Formula Endpoints", 1)

add_endpoint(doc, "Cashflow Formula", "Calculate monthly interest", "POST", "/api/cashflow/formulas/monthly-interest-universal", BASE + "/cashflow/formulas/monthly-interest-universal",
            [("balance_prior","Body","number","Yes","Prior balance in dollars"),("coupon_pct","Body","number","Yes","Annual coupon percentage")],
            "JSON object: balance_prior, coupon_pct.",
            [{"body":{"balance_prior":1000000,"coupon_pct":5.5},"response":{"monthly_interest":4583.33}}, {"body":{"balance_prior":24000000,"coupon_pct":5.25},"response":{"monthly_interest":105000}}])

add_endpoint(doc, "Cashflow Formula", "Reset floating-rate coupon", "POST", "/api/cashflow/formulas/floating-rate-coupon-reset", BASE + "/cashflow/formulas/floating-rate-coupon-reset",
            [("sofr_pct","Body","number","Yes","Index percentage"),("spread_pct","Body","number","Yes","Spread percentage"),("floor_pct","Body","number","Yes","Minimum percentage"),("cap_pct","Body","number","Yes","Maximum percentage")],
            "JSON object: sofr_pct, spread_pct, floor_pct, cap_pct.",
            [{"body":{"sofr_pct":4.5,"spread_pct":0.45,"floor_pct":0,"cap_pct":10},"response":{"coupon_pct":4.95}}, {"body":{"sofr_pct":5.15,"spread_pct":0.75,"floor_pct":1,"cap_pct":8.5},"response":{"coupon_pct":5.9}}])

add_endpoint(doc, "Cashflow Formula", "Calculate accrued interest", "POST", "/api/cashflow/formulas/accrued-interest", BASE + "/cashflow/formulas/accrued-interest",
            [("coupon","Body","number","Yes","Annual coupon percentage"),("days","Body","integer","Yes","Accrued days")],
            "JSON object: coupon, days.",
            [{"body":{"coupon":5.5,"days":15},"response":{"accrued_interest":0.2259}}, {"body":{"coupon":6.25,"days":31},"response":{"accrued_interest":0.5309}}])

add_title(doc, "6. Prepayment Formula Endpoints", 1)

add_endpoint(doc, "Prepayment Formula", "Convert CPR to SMM", "POST", "/api/prepayment/formulas/cpr-to-smm", BASE + "/prepayment/formulas/cpr-to-smm",
            [("cpr","Body","number","Yes","Annual prepayment rate"),("as_percent","Body","boolean","Yes","True for percent; false for fraction")],
            "JSON object: cpr, as_percent.",
            [{"body":{"cpr":0.06,"as_percent":False},"response":{"cpr":0.06,"smm":0.005143}}, {"body":{"cpr":6,"as_percent":True},"response":{"cpr":0.06,"smm":0.005143}}])

add_endpoint(doc, "Prepayment Formula", "Calculate collateral scheduled principal", "POST", "/api/prepayment/formulas/scheduled-principal-collateral", BASE + "/prepayment/formulas/scheduled-principal-collateral",
            [("balance","Body","number","Yes","Prior-period collateral balance"),("wac_pct","Body","number","Yes","Gross weighted-average coupon"),("remaining_term_months","Body","integer","Yes","Remaining term in months")],
            "JSON object: balance, wac_pct, remaining_term_months.",
            [{"body":{"balance":1000000,"wac_pct":6,"remaining_term_months":360},"response":{"scheduled_principal":599.55}}, {"body":{"balance":25000000,"wac_pct":6.2,"remaining_term_months":327},"response":{"scheduled_principal":8494.56}}])

add_endpoint(doc, "Prepayment Formula", "Calculate asset principal using SMM", "POST", "/api/prepayment/formulas/asset-principal-with-smm", BASE + "/prepayment/formulas/asset-principal-with-smm",
            [("beginning_balance","Body","number","Yes","Beginning collateral balance"),("scheduled_principal","Body","number","Yes","Scheduled principal amount"),("smm","Body","number","Yes","Single monthly mortality fraction")],
            "JSON object: beginning_balance, scheduled_principal, smm.",
            [{"body":{"beginning_balance":1000000,"scheduled_principal":1000,"smm":0.005},"response":{"prepayment":4995,"total_principal":5995}}, {"body":{"beginning_balance":25000000,"scheduled_principal":85000,"smm":0.005143},"response":{"prepayment":128571.43,"total_principal":213571.43}}])

add_title(doc, "7. Waterfall Formula Endpoints", 1)

add_endpoint(doc, "Waterfall Formula", "Calculate pass-through strip", "POST", "/api/waterfall/formulas/pass-through-strip", BASE + "/waterfall/formulas/pass-through-strip",
            [("asset_principal","Body","number","Yes","Principal available for distribution"),("share_pct","Body","number","Yes","Tranche share percentage")],
            "JSON object: asset_principal, share_pct.",
            [{"body":{"asset_principal":1000000,"share_pct":40},"response":{"allocated_principal":400000}}, {"body":{"asset_principal":213571.43,"share_pct":62.5},"response":{"allocated_principal":133482.14}}])

add_endpoint(doc, "Waterfall Formula", "Calculate sequential block principal", "POST", "/api/waterfall/formulas/sequential-block", BASE + "/waterfall/formulas/sequential-block",
            [("asset_principal","Body","number","Yes","Principal available for allocation"),("block_share_pct","Body","number","Yes","Block share percentage")],
            "JSON object: asset_principal, block_share_pct.",
            [{"body":{"asset_principal":1000000,"block_share_pct":100},"response":{"allocated_principal":1000000}}, {"body":{"asset_principal":213571.43,"block_share_pct":75},"response":{"allocated_principal":160178.57}}])

add_endpoint(doc, "Waterfall Formula", "Calculate balance factor", "POST", "/api/waterfall/formulas/balance-factor", BASE + "/waterfall/formulas/balance-factor",
            [("original_balance","Body","number","Yes","Original tranche balance"),("factor","Body","number","Yes","Fraction of original balance remaining")],
            "JSON object: original_balance, factor.",
            [{"body":{"original_balance":1000000,"factor":0.95},"response":{"current_balance":950000}}, {"body":{"original_balance":6000000,"factor":0.83333333},"response":{"current_balance":4999999.98}}])

add_title(doc, "8. CORS and Deployment Notes", 1)
add_info_table(doc, [
    ("CORS", "Must be enabled by the API server or nginx reverse proxy."),
    ("POST preflight", "The application sends application/json and may trigger an OPTIONS request."),
    ("Allowed methods", "GET, POST, and OPTIONS should be permitted."),
    ("Allowed headers", "Accept and Content-Type should be permitted."),
    ("Recommended origin", "Serve the frontend and API from the same origin or HTTPS API origin."),
])

output = "c:\\Projects\\Bond-trader\\Bond-Trader-API-Documentation.docx"
doc.save(output)
print(output)
