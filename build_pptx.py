"""
build_pptx.py  —  Generates CSIT121a_GroupName_Presentation.pptx
Run: python build_pptx.py
Requires: pip install python-pptx
"""

import subprocess, sys

# Auto-install python-pptx if missing
try:
    from pptx import Presentation
    from pptx.util import Inches, Pt, Emu
    from pptx.dml.color import RGBColor
    from pptx.enum.text import PP_ALIGN
    from pptx.util import Inches, Pt
except ImportError:
    print("Installing python-pptx...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "python-pptx"])
    from pptx import Presentation
    from pptx.util import Inches, Pt, Emu
    from pptx.dml.color import RGBColor
    from pptx.enum.text import PP_ALIGN

import os

# ── Output path ─────────────────────────────────────────────
OUTPUT = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                      "CSIT121a_GroupName_Presentation.pptx")

# ── Color palette ────────────────────────────────────────────
DARK_BG    = RGBColor(0x0F, 0x17, 0x2A)   # #0f172a
CARD_BG    = RGBColor(0x1E, 0x29, 0x3B)   # #1e293b
NAVY       = RGBColor(0x1E, 0x3A, 0x5F)   # #1e3a5f
BLUE       = RGBColor(0x3B, 0x82, 0xF6)   # #3b82f6
LIGHT_BLUE = RGBColor(0x93, 0xC5, 0xFD)   # #93c5fd
GREEN      = RGBColor(0x22, 0xC5, 0x5E)   # #22c55e
PURPLE     = RGBColor(0xA8, 0x55, 0xF7)   # #a855f7
ORANGE     = RGBColor(0xF9, 0x73, 0x16)   # #f97316
WHITE      = RGBColor(0xFF, 0xFF, 0xFF)
MUTED      = RGBColor(0x94, 0xA3, 0xB8)   # #94a3b8
LIGHT      = RGBColor(0xE2, 0xE8, 0xF0)   # #e2e8f0

# ── Slide dimensions (16:9 widescreen) ──────────────────────
W = Inches(13.33)
H = Inches(7.5)

prs = Presentation()
prs.slide_width  = W
prs.slide_height = H

BLANK = prs.slide_layouts[6]   # completely blank layout

# ══════════════════════════════════════════════════════════════
#  HELPER FUNCTIONS
# ══════════════════════════════════════════════════════════════

def add_slide():
    return prs.slides.add_slide(BLANK)

def fill_slide_bg(slide, color):
    """Fill slide background with a solid color."""
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = color

def add_rect(slide, x, y, w, h, color, alpha=None):
    shape = slide.shapes.add_shape(
        1,  # MSO_SHAPE_TYPE.RECTANGLE
        Inches(x), Inches(y), Inches(w), Inches(h)
    )
    shape.fill.solid()
    shape.fill.fore_color.rgb = color
    shape.line.fill.background()
    return shape

def add_text(slide, text, x, y, w, h,
             size=18, bold=False, color=WHITE,
             align=PP_ALIGN.LEFT, italic=False, wrap=True):
    txBox = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    txBox.word_wrap = wrap
    tf = txBox.text_frame
    tf.word_wrap = wrap
    p = tf.paragraphs[0]
    p.alignment = align
    run = p.add_run()
    run.text = text
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = color
    run.font.name = "Calibri"
    return txBox

def add_text_box_multi(slide, lines, x, y, w, h,
                       default_size=11, default_color=LIGHT,
                       default_align=PP_ALIGN.LEFT):
    """
    lines = list of dicts:
      { 'text': str, 'size': int, 'bold': bool, 'color': RGBColor,
        'align': PP_ALIGN, 'italic': bool, 'space_before': int }
    """
    txBox = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    txBox.word_wrap = True
    tf = txBox.text_frame
    tf.word_wrap = True

    first = True
    for line in lines:
        if first:
            p = tf.paragraphs[0]
            first = False
        else:
            p = tf.add_paragraph()

        p.alignment = line.get('align', default_align)
        if 'space_before' in line:
            p.space_before = Pt(line['space_before'])

        run = p.add_run()
        run.text = line.get('text', '')
        run.font.size = Pt(line.get('size', default_size))
        run.font.bold = line.get('bold', False)
        run.font.italic = line.get('italic', False)
        run.font.color.rgb = line.get('color', default_color)
        run.font.name = "Calibri"

    return txBox

def accent_bar(slide):
    """Blue gradient-like top accent bar."""
    add_rect(slide, 0, 0, 13.33, 0.08, BLUE)

def slide_number(slide, num, total=11):
    add_text(slide, f"{num:02d} / {total}", 12.4, 0.12, 0.8, 0.25,
             size=8, color=MUTED, align=PP_ALIGN.RIGHT)

def section_tag(slide, text):
    r = add_rect(slide, 0.5, 0.2, 1.8, 0.22, RGBColor(0x1E, 0x2D, 0x42))
    add_text(slide, text.upper(), 0.52, 0.21, 1.76, 0.2,
             size=7, bold=True, color=BLUE)

def slide_title(slide, text, y=0.5):
    add_text(slide, text, 0.5, y, 12.3, 0.85,
             size=26, bold=True, color=WHITE)

def divider_line(slide, y):
    add_rect(slide, 0.5, y, 12.3, 0.03, BLUE)

# ══════════════════════════════════════════════════════════════
#  SLIDE 1 — TITLE
# ══════════════════════════════════════════════════════════════
s1 = add_slide()
fill_slide_bg(s1, NAVY)
accent_bar(s1)
slide_number(s1, 1)

# Big title
add_text(s1, "📅  BookEase", 1, 1.2, 11.3, 1.5,
         size=44, bold=True, color=WHITE, align=PP_ALIGN.CENTER)

add_text(s1, "Business Booking & Reservation Manager",
         1, 2.55, 11.3, 0.5, size=18, color=LIGHT_BLUE, align=PP_ALIGN.CENTER)

add_text(s1, "CSIT 121A  —  Final Project Presentation",
         1, 3.1, 11.3, 0.35, size=11, color=MUTED, align=PP_ALIGN.CENTER)

add_rect(s1, 5.5, 3.55, 2.33, 0.05, BLUE)   # divider

add_text(s1, "[Group Name]  |  April 2026  |  [Instructor Name]",
         1, 3.75, 11.3, 0.3, size=10, color=MUTED, align=PP_ALIGN.CENTER)

members = [
    "👤 [Name] — Leader",  "💻 [Name] — Programmer",
    "💻 [Name] — Programmer", "📝 [Name] — Documenter",
    "🎤 [Name] — Presenter", "🎤 [Name] — Presenter",
]
mx = [0.5, 3.0, 5.5, 8.0, 10.0, 11.5]   # rough x positions
for i, m in enumerate(members):
    col = i % 3
    row = i // 3
    rx = 0.5 + col * 4.25
    ry = 4.3 + row * 0.45
    add_rect(s1, rx, ry, 3.9, 0.38, RGBColor(0x1E, 0x40, 0x6E))
    add_text(s1, m, rx + 0.05, ry + 0.04, 3.8, 0.3,
             size=9.5, color=LIGHT_BLUE)

# ══════════════════════════════════════════════════════════════
#  SLIDE 2 — INTRODUCTION
# ══════════════════════════════════════════════════════════════
s2 = add_slide()
fill_slide_bg(s2, DARK_BG)
accent_bar(s2)
slide_number(s2, 2)
section_tag(s2, "Introduction")
slide_title(s2, "What is BookEase?")
divider_line(s2, 1.38)

# Left column — description
add_text_box_multi(s2, [
    {'text': 'BookEase is a command-line appointment management system built entirely in C++.', 'size': 11, 'color': LIGHT},
    {'text': '', 'size': 6},
    {'text': 'It helps small businesses manage their daily booking schedule without internet access or expensive software.', 'size': 11, 'color': LIGHT},
    {'text': '', 'size': 6},
    {'text': 'Operating hours are strictly enforced: 10:00 AM – 10:00 PM', 'size': 11, 'bold': True, 'color': BLUE},
    {'text': '', 'size': 6},
    {'text': 'All data is stored persistently in plain-text files so no appointment is ever lost between sessions.', 'size': 11, 'color': LIGHT},
], 0.5, 1.55, 6.2, 4.5)

# Right column — cards
cards = [
    ("🏥", "Target Users", "Salons, clinics, spas, consultancy offices needing appointment control."),
    ("💾", "Built With", "Pure C++ (C++11), compiled with MinGW GCC. No external libraries required."),
]
for i, (icon, title, desc) in enumerate(cards):
    ry = 1.55 + i * 2.0
    add_rect(s2, 7.1, ry, 5.7, 1.7, CARD_BG)
    add_text(s2, icon + "  " + title, 7.3, ry + 0.15, 5.3, 0.4, size=12, bold=True, color=WHITE)
    add_text(s2, desc, 7.3, ry + 0.62, 5.3, 0.9, size=10, color=MUTED)

# ══════════════════════════════════════════════════════════════
#  SLIDE 3 — OBJECTIVES
# ══════════════════════════════════════════════════════════════
s3 = add_slide()
fill_slide_bg(s3, DARK_BG)
accent_bar(s3)
slide_number(s3, 3)
section_tag(s3, "Objectives")
slide_title(s3, "What We Set Out to Do")
divider_line(s3, 1.38)

objectives = [
    "✦  Demonstrate all 8 CSIT 121A modules in a single real-world application",
    "✦  Support two booking types: pre-scheduled Reservations and same-day Walk-Ins",
    "✦  Enforce operating hours (10 AM–10 PM) and prevent slot overlaps",
    "✦  Store all data in text files for persistence between sessions",
    "✦  Apply OOP principles: encapsulation, inheritance, and polymorphism",
    "✦  Write clean, modular code with meaningful names and inline comments",
]
for i, obj in enumerate(objectives):
    add_text(s3, obj, 0.5, 1.55 + i * 0.75, 8.0, 0.6, size=11, color=LIGHT)

# Hours box
add_rect(s3, 9.0, 1.6, 3.8, 4.5, CARD_BG)
add_text(s3, "Core Operating Rule", 9.1, 1.85, 3.6, 0.3, size=9, color=MUTED, align=PP_ALIGN.CENTER)
add_text(s3, "10 AM", 9.0, 2.3, 3.8, 1.0, size=36, bold=True, color=BLUE, align=PP_ALIGN.CENTER)
add_text(s3, "—", 9.0, 3.2, 3.8, 0.5, size=22, color=MUTED, align=PP_ALIGN.CENTER)
add_text(s3, "10 PM", 9.0, 3.65, 3.8, 1.0, size=36, bold=True, color=PURPLE, align=PP_ALIGN.CENTER)
add_text(s3, "All bookings must fall\nwithin these hours", 9.0, 4.7, 3.8, 0.6, size=9, color=MUTED, align=PP_ALIGN.CENTER)

# ══════════════════════════════════════════════════════════════
#  SLIDE 4 — FEATURES (1)
# ══════════════════════════════════════════════════════════════
s4 = add_slide()
fill_slide_bg(s4, DARK_BG)
accent_bar(s4)
slide_number(s4, 4)
section_tag(s4, "System Features")
slide_title(s4, "Key Features — Customer & Booking Management")
divider_line(s4, 1.38)

feat_cards = [
    ("👤", "Customer Registration",   "Register customers with name, phone, email. Auto-assigned unique ID. Saved instantly."),
    ("📋", "Make a Reservation",       "Pre-schedule a booking with date, time, and duration (30, 60, 90, or 120 minutes)."),
    ("🚶", "Walk-In Booking",          "Same-day 30-minute slot with staff assignment. No prior planning needed."),
    ("🗓️", "View All Bookings",        "See every booking — Reservations and Walk-Ins — with status (Active / Cancelled)."),
    ("🔍", "Filter by Date",           "Narrow bookings to a specific date using YYYY-MM-DD format."),
    ("❌", "Cancel a Booking",         "Mark any active booking as cancelled by ID. Record is retained for history."),
]
cols, rows = 3, 2
cw, ch = 4.1, 2.2
sx, sy = 0.5, 1.55
for i, (icon, title, desc) in enumerate(feat_cards):
    col = i % cols
    row = i // cols
    rx = sx + col * (cw + 0.15)
    ry = sy + row * (ch + 0.1)
    add_rect(s4, rx, ry, cw, ch, CARD_BG)
    add_text(s4, icon + "  " + title, rx + 0.15, ry + 0.15, cw - 0.3, 0.4, size=12, bold=True, color=WHITE)
    add_text(s4, desc, rx + 0.15, ry + 0.65, cw - 0.3, 1.35, size=9.5, color=MUTED)

# ══════════════════════════════════════════════════════════════
#  SLIDE 5 — FEATURES (2) Smart Scheduling
# ══════════════════════════════════════════════════════════════
s5 = add_slide()
fill_slide_bg(s5, DARK_BG)
accent_bar(s5)
slide_number(s5, 5)
section_tag(s5, "System Features")
slide_title(s5, "Intelligent Scheduling Features")
divider_line(s5, 1.38)

smart = [
    ("🔐", "Operating Hours Enforcement",     BLUE,
     "Every booking is validated against 10:00 AM – 10:00 PM. Any slot starting or ending outside is automatically rejected."),
    ("⚡", "Overlap / Double-Booking Detection", ORANGE,
     "Before confirming, the system scans all active same-day bookings and blocks any time conflict to protect customers."),
    ("🟢", "Available Slot Viewer",            GREEN,
     "Instantly shows all free 30-minute windows for any chosen date, making it easy to suggest available times."),
    ("💾", "Automatic Data Persistence",       PURPLE,
     "Data is written to customers.txt and reservations.txt after every operation. Reloaded automatically on startup."),
]
for i, (icon, title, accent, desc) in enumerate(smart):
    col = i % 2
    row = i // 2
    rx = 0.5 + col * 6.5
    ry = 1.55 + row * 2.35
    add_rect(s5, rx, ry, 6.3, 2.15, CARD_BG)
    add_rect(s5, rx, ry, 0.07, 2.15, accent)
    add_text(s5, icon + "  " + title, rx + 0.2, ry + 0.12, 5.9, 0.4, size=12, bold=True, color=WHITE)
    add_text(s5, desc, rx + 0.2, ry + 0.62, 5.9, 1.3, size=10, color=MUTED)

# ══════════════════════════════════════════════════════════════
#  SLIDE 6 — FILE STRUCTURE
# ══════════════════════════════════════════════════════════════
s6 = add_slide()
fill_slide_bg(s6, DARK_BG)
accent_bar(s6)
slide_number(s6, 6)
section_tag(s6, "System Features")
slide_title(s6, "System File Structure")
divider_line(s6, 1.38)

add_text(s6, "Source Code Files", 0.5, 1.5, 6.0, 0.35, size=12, bold=True, color=BLUE)
file_rows = [
    ("Booking.h / .cpp",       "Abstract base class — defines polymorphic interface"),
    ("Reservation.h / .cpp",   "Pre-scheduled booking (inherits Booking)"),
    ("WalkIn.h / .cpp",        "Same-day walk-in booking (inherits Booking)"),
    ("Customer.h / .cpp",      "Customer profile (name, phone, email)"),
    ("BookingManager.h / .cpp","Controller — file I/O, all business logic"),
    ("main.cpp",               "Entry point — clean switch-based menu"),
]
for i, (f, r) in enumerate(file_rows):
    ry = 1.92 + i * 0.67
    bg = RGBColor(0x1A, 0x25, 0x38) if i % 2 == 0 else CARD_BG
    add_rect(s6, 0.5, ry, 6.0, 0.6, bg)
    add_text(s6, f, 0.65, ry + 0.08, 2.5, 0.42, size=9.5, bold=True, color=BLUE)
    add_text(s6, r, 3.2, ry + 0.08, 3.2, 0.42, size=9.5, color=MUTED)

add_text(s6, "Data Files (Auto-Generated)", 7.3, 1.5, 5.5, 0.35, size=12, bold=True, color=BLUE)
add_rect(s6, 7.3, 1.92, 5.5, 2.5, RGBColor(0x02, 0x06, 0x17))
code_lines = [
    "# customers.txt",
    "1|Maria Santos|09171234567|maria@email.com",
    "2|Juan Dela Cruz|09181234567|juan@email.com",
    "",
    "# reservations.txt",
    "RESERVATION|1|1|Maria Santos|2026-04-05",
    "  |14|30|60|Massage|Notes|0",
    "WALKIN|2|2|Juan Dela Cruz|2026-04-05",
    "  |10|0|Haircut|Staff A|0",
]
for i, line in enumerate(code_lines):
    color = MUTED if line.startswith("#") else (LIGHT if line else MUTED)
    add_text(s6, line, 7.45, 2.0 + i * 0.26, 5.2, 0.25, size=8, color=color)

# ══════════════════════════════════════════════════════════════
#  SLIDE 7 — SYSTEM DEMONSTRATION
# ══════════════════════════════════════════════════════════════
s7 = add_slide()
fill_slide_bg(s7, DARK_BG)
accent_bar(s7)
slide_number(s7, 7)
section_tag(s7, "System Demonstration")
slide_title(s7, "Live Program Demo")
divider_line(s7, 1.38)

add_rect(s7, 0.5, 1.55, 5.9, 5.5, RGBColor(0x02, 0x06, 0x17))
menu_lines = [
    ("====================================================", BLUE),
    (" BookEase - Business Booking Manager  v1.0", LIGHT),
    (" Operating Hours: 10:00 AM  –  10:00 PM", LIGHT),
    ("====================================================", BLUE),
    (" [File] Customers loaded — 2 records", GREEN),
    (" [File] Bookings loaded  — 3 records", GREEN),
    ("", LIGHT),
    ("               MAIN MENU", WHITE),
    ("====================================================", BLUE),
    (" [CUSTOMERS]", MUTED),
    ("  1.  Register New Customer", LIGHT),
    ("  2.  View All Customers", LIGHT),
    ("", LIGHT),
    (" [BOOKINGS]", MUTED),
    ("  3.  Make a Reservation  (pre-scheduled)", LIGHT),
    ("  4.  Add a Walk-In       (same-day, 30 min)", LIGHT),
    ("  5.  View All Bookings", LIGHT),
    ("  6.  View Bookings by Date", LIGHT),
    ("  7.  Cancel a Booking", LIGHT),
    ("  8.  View Available Slots", LIGHT),
    ("  0.  Save & Exit", LIGHT),
]
for i, (line, color) in enumerate(menu_lines):
    add_text(s7, line, 0.6, 1.65 + i * 0.255, 5.7, 0.25, size=7.5, color=color)

add_rect(s7, 6.9, 1.55, 5.9, 5.5, RGBColor(0x02, 0x06, 0x17))
sample_lines = [
    (" Enter choice: 3", GREEN),
    (" -----------------------------------------------", MUTED),
    (" MAKE A RESERVATION", LIGHT),
    (" -----------------------------------------------", MUTED),
    (" Enter Customer ID: 1", LIGHT),
    (" Enter Date (YYYY-MM-DD): 2026-04-05", LIGHT),
    (" Enter Hour (10-21, 24-h): 14", LIGHT),
    (" Enter Minutes (0 or 30): 30", LIGHT),
    (" Duration (30/60/90/120 min): 60", LIGHT),
    (" Service / Purpose : Full Body Massage", LIGHT),
    (" Notes (optional)  : Allergic to lavender", LIGHT),
    ("", LIGHT),
    (" Reservation confirmed! ID: 1", GREEN),
    ("", LIGHT),
    (" Enter choice: 8", GREEN),
    (" -----------------------------------------------", MUTED),
    (" VIEW AVAILABLE SLOTS — 2026-04-05", LIGHT),
    (" -----------------------------------------------", MUTED),
    ("   10:00 AM    10:30 AM    11:00 AM", GREEN),
    ("   11:30 AM    12:00 PM    12:30 PM ...", GREEN),
]
for i, (line, color) in enumerate(sample_lines):
    add_text(s7, line, 7.0, 1.65 + i * 0.255, 5.7, 0.25, size=7.5, color=color)

# ══════════════════════════════════════════════════════════════
#  SLIDE 8 — TECHNOLOGIES USED
# ══════════════════════════════════════════════════════════════
s8 = add_slide()
fill_slide_bg(s8, DARK_BG)
accent_bar(s8)
slide_number(s8, 8)
section_tag(s8, "Technologies Used")
slide_title(s8, "Tools & Technologies")
divider_line(s8, 1.38)

tech = [
    ("⚙️", "C++ (C++11 Standard)", "Core programming language. Uses STL, OOP, file streams, and dynamic memory."),
    ("🔧", "MinGW GCC Compiler", "Compiles source code into a standalone Windows executable (.exe)."),
    ("📁", "Plain Text File Storage", "Pipe-delimited .txt files act as the database. No external DB required."),
]
for i, (icon, title, desc) in enumerate(tech):
    rx = 0.5 + i * 4.25
    add_rect(s8, rx, 1.55, 4.0, 2.2, CARD_BG)
    add_text(s8, icon, rx + 1.6, 1.68, 0.8, 0.5, size=22, align=PP_ALIGN.CENTER)
    add_text(s8, title, rx + 0.15, 2.3, 3.7, 0.4, size=11, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
    add_text(s8, desc, rx + 0.15, 2.78, 3.7, 0.85, size=9.5, color=MUTED, align=PP_ALIGN.CENTER)

add_text(s8, "Key C++ Features Used", 0.5, 4.0, 12.3, 0.35, size=12, bold=True, color=BLUE)

badges = [
    ("std::vector", BLUE), ("std::string", BLUE), ("std::ifstream / ofstream", BLUE),
    ("virtual functions", GREEN), ("abstract classes", GREEN), ("inheritance", GREEN),
    ("new / delete", PURPLE), ("dynamic_cast", PURPLE), ("base class pointers", PURPLE),
    ("switch / while loops", ORANGE), ("input validation", ORANGE), ("getline / istringstream", ORANGE),
]
bx, by = 0.5, 4.45
for i, (label, color) in enumerate(badges):
    col = i % 6
    row = i // 6
    rx = bx + col * 2.1
    ry = by + row * 0.6
    add_rect(s8, rx, ry, 2.0, 0.45, RGBColor(int(color[0]*0.3), int(color[1]*0.3), int(color[2]*0.3)))
    add_text(s8, label, rx + 0.05, ry + 0.05, 1.9, 0.35, size=8.5, bold=True, color=color)

# ══════════════════════════════════════════════════════════════
#  SLIDE 9 — APPLICATION OF MODULES
# ══════════════════════════════════════════════════════════════
s9 = add_slide()
fill_slide_bg(s9, DARK_BG)
accent_bar(s9)
slide_number(s9, 9)
section_tag(s9, "Application of Modules")
slide_title(s9, "How We Applied Modules 1–8")
divider_line(s9, 1.38)

modules = [
    ("1", BLUE,   "Basic I/O",              "cin / cout for all menus & prompts; cerr for file errors"),
    ("2", BLUE,   "Variables & Constants",   "OPEN_HOUR=10, CLOSE_HOUR=22; int, string, bool member attributes"),
    ("3", GREEN,  "Control Structures",      "while(true) event loop; switch menu; while validators; nested for; if/else checks"),
    ("4", GREEN,  "Functions",               "Clean main(); displayMainMenu(), printHeader(), isSlotAvailable(), getTimeString()"),
    ("5", PURPLE, "Vectors & Strings",       "vector<Customer>, vector<Booking*>; string for all names, dates, tokens"),
    ("6", PURPLE, "Memory Management",       "new Reservation* / new WalkIn*; delete in destructor loop & error paths"),
    ("7", ORANGE, "OOP — Encapsulation, Inheritance, Polymorphism",
                                             "Abstract Booking base; Reservation & WalkIn derived; vector<Booking*> runtime dispatch"),
    ("8", ORANGE, "File Handling",           "ifstream load on start; ofstream save after every op; pipe-delimited; error-checked open"),
]
header_y = 1.55
add_rect(s9, 0.5, header_y, 0.55, 0.38, NAVY)
add_rect(s9, 1.1, header_y, 2.8, 0.38, NAVY)
add_rect(s9, 3.95, header_y, 9.0, 0.38, NAVY)
add_text(s9, "M", 0.5, header_y+0.05, 0.55, 0.28, size=8, bold=True, color=LIGHT_BLUE)
add_text(s9, "Concept", 1.1, header_y+0.05, 2.8, 0.28, size=8, bold=True, color=LIGHT_BLUE)
add_text(s9, "Implementation in BookEase", 3.95, header_y+0.05, 9.0, 0.28, size=8, bold=True, color=LIGHT_BLUE)

for i, (num, color, concept, impl) in enumerate(modules):
    ry = header_y + 0.42 + i * 0.65
    bg = RGBColor(0x1A, 0x25, 0x38) if i % 2 == 0 else CARD_BG
    add_rect(s9, 0.5, ry, 0.55, 0.6, bg)
    add_rect(s9, 1.1, ry, 2.8, 0.6, bg)
    add_rect(s9, 3.95, ry, 9.0, 0.6, bg)
    # Badge
    add_rect(s9, 0.58, ry + 0.1, 0.38, 0.38, RGBColor(int(color[0]*0.25), int(color[1]*0.25), int(color[2]*0.25)))
    add_text(s9, num, 0.58, ry + 0.08, 0.38, 0.42, size=10, bold=True, color=color, align=PP_ALIGN.CENTER)
    add_text(s9, concept, 1.15, ry + 0.1, 2.7, 0.42, size=8.5, bold=True, color=color)
    add_text(s9, impl, 4.0, ry + 0.08, 8.8, 0.5, size=8.5, color=LIGHT)

# ══════════════════════════════════════════════════════════════
#  SLIDE 10 — CHALLENGES & SOLUTIONS
# ══════════════════════════════════════════════════════════════
s10 = add_slide()
fill_slide_bg(s10, DARK_BG)
accent_bar(s10)
slide_number(s10, 10)
section_tag(s10, "Challenges & Solutions")
slide_title(s10, "Problems Encountered & How We Solved Them")
divider_line(s10, 1.38)

challenges = [
    ("Storing Reservation and WalkIn in the same container",
     "Used std::vector<Booking*> — base-class pointers enable polymorphic storage and runtime dispatch via virtual functions."),
    ("Detecting overlaps across booking types with different durations",
     "Converted all times to minutes-from-midnight. Used dynamic_cast to get Reservation duration; WalkIn defaults to 30 min."),
    ("Preventing memory leaks when using 'new' for validation",
     "Called 'delete' in every early-return error path. Only pushed the raw pointer to vector on success (vector then owns it)."),
    ("Serializing two derived types to one text file and reconstructing them",
     "Added a type-tag prefix (RESERVATION| or WALKIN|) as the first field on each line to rebuild the correct object on load."),
]
for i, (challenge, solution) in enumerate(challenges):
    col = i % 2
    row = i // 2
    rx = 0.5 + col * 6.5
    ry = 1.55 + row * 2.75

    add_rect(s10, rx, ry, 6.3, 1.2, RGBColor(0x2D, 0x18, 0x10))
    add_rect(s10, rx, ry, 0.07, 1.2, ORANGE)
    add_text(s10, "⚠  CHALLENGE", rx + 0.2, ry + 0.08, 5.9, 0.25, size=7.5, bold=True, color=ORANGE)
    add_text(s10, challenge, rx + 0.2, ry + 0.38, 5.9, 0.7, size=9.5, color=LIGHT)

    add_rect(s10, rx, ry + 1.3, 6.3, 1.25, RGBColor(0x0E, 0x2B, 0x18))
    add_rect(s10, rx, ry + 1.3, 0.07, 1.25, GREEN)
    add_text(s10, "✔  SOLUTION", rx + 0.2, ry + 1.38, 5.9, 0.25, size=7.5, bold=True, color=GREEN)
    add_text(s10, solution, rx + 0.2, ry + 1.68, 5.9, 0.75, size=9.5, color=LIGHT)

# ══════════════════════════════════════════════════════════════
#  SLIDE 11 — CONCLUSION
# ══════════════════════════════════════════════════════════════
s11 = add_slide()
fill_slide_bg(s11, NAVY)
accent_bar(s11)
slide_number(s11, 11)
section_tag(s11, "Conclusion")
slide_title(s11, "What We Built & What We Learned")
divider_line(s11, 1.38)

add_text(s11, "Summary", 0.5, 1.5, 6.0, 0.35, size=12, bold=True, color=BLUE)

checkmarks = [
    "✅  Customer registration & management",
    "✅  Two booking types with OOP inheritance",
    "✅  Runtime polymorphism via virtual functions",
    "✅  Dynamic memory with safe new / delete",
    "✅  Persistent file storage (load + save)",
    "✅  Smart overlap & hours validation",
]
for i, c in enumerate(checkmarks):
    add_text(s11, c, 0.5, 1.92 + i * 0.66, 6.0, 0.55, size=11, color=LIGHT)

add_text(s11, "Key Takeaways", 7.0, 1.5, 5.8, 0.35, size=12, bold=True, color=BLUE)

takeaways = [
    (BLUE,   "OOP",         "Abstract base classes force clean interfaces and design-first thinking."),
    (GREEN,  "Polymorphism","One loop handles all types — no messy type-checking needed."),
    (PURPLE, "Memory",      "Every 'new' must have a 'delete'. Destructors are not optional."),
    (ORANGE, "File I/O",    "Always check if the file opened. Never assume it worked silently."),
]
for i, (color, kw, desc) in enumerate(takeaways):
    ry = 1.92 + i * 1.28
    add_rect(s11, 7.0, ry, 5.8, 1.1, CARD_BG)
    add_rect(s11, 7.0, ry, 0.07, 1.1, color)
    add_text(s11, kw, 7.15, ry + 0.08, 5.5, 0.3, size=10, bold=True, color=color)
    add_text(s11, desc, 7.15, ry + 0.42, 5.5, 0.55, size=9.5, color=LIGHT)

add_text(s11, "Thank you for listening!   —   [Group Name]  |  CSIT 121A  |  April 2026",
         0.5, 7.0, 12.3, 0.35, size=9.5, color=MUTED, align=PP_ALIGN.CENTER)

# ══════════════════════════════════════════════════════════════
#  SAVE
# ══════════════════════════════════════════════════════════════
prs.save(OUTPUT)
print(f"\n  ✅  Saved: {OUTPUT}\n")
print("  Open the .pptx in PowerPoint or LibreOffice Impress to present.")
