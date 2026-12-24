"""
Generate contractor-ready 1:1 millimeter AutoCAD DXF + A2 Blueprint PDF/PNG
for Flat 2 (FRD 2, R.C.A 87.40 sq.m / C.A 83.71 sq.m).

Coordinate mapping from Three.js (X=East, Z=South) to CAD (X=East, Y=North):
    dx = x * 1000
    dy = -z * 1000
"""
import math
from pathlib import Path
import ezdxf
from ezdxf import colors
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from ezdxf.addons.drawing import RenderContext, Frontend
from ezdxf.addons.drawing.matplotlib import MatplotlibBackend

OUT_DIR = Path("/Users/jashveragiwala/Desktop/House Interior/cad")
OUT_DIR.mkdir(parents=True, exist_ok=True)
DXF_PATH = OUT_DIR / "Flat2_Interior_Plan.dxf"
PDF_PATH = OUT_DIR / "Flat2_Interior_Blueprint.pdf"
PNG_PATH = OUT_DIR / "Flat2_Interior_Blueprint.png"

def pt(x, z):
    """Convert Three.js meters (x, z) -> AutoCAD mm (x, -z)."""
    return (round(x * 1000.0, 1), round(-z * 1000.0, 1))

def rect_pts(x1, z1, x2, z2):
    return [pt(x1, z1), pt(x2, z1), pt(x2, z2), pt(x1, z2)]

def main():
    doc = ezdxf.new("R2010", setup=True)
    doc.header["$INSUNITS"] = 4  # Millimeters
    doc.header["$MEASUREMENT"] = 1  # Metric
    msp = doc.modelspace()

    # Standard Contractor Layers
    layers = [
        ("A-WALLS",     colors.WHITE,   35, "CONTINUOUS"),
        ("A-CHAJJA",    colors.GRAY,    18, "DASHED"),
        ("A-DOORS",     30,             25, "CONTINUOUS"),   # Orange/Brown
        ("A-WINDOWS",   colors.CYAN,    25, "CONTINUOUS"),
        ("I-FURNITURE", 140,            20, "CONTINUOUS"),   # Bright sky blue (crisp on dark & light!)
        ("I-WARDROBES", colors.MAGENTA, 25, "CONTINUOUS"),
        ("I-KITCHEN",   colors.YELLOW,  20, "CONTINUOUS"),
        ("P-SANITARY",  colors.CYAN,    18, "CONTINUOUS"),
        ("E-MEP-AC",    colors.RED,     25, "CONTINUOUS"),
        ("E-LIGHTING",  colors.GREEN,   15, "DASHED"),
        ("A-DIMS",      colors.YELLOW,  18, "CONTINUOUS"),
        ("A-TEXT",      colors.WHITE,   18, "CONTINUOUS"),
        ("A-TITLE",     colors.WHITE,   30, "CONTINUOUS"),
    ]
    for name, col, lw, lt in layers:
        if lt not in doc.linetypes:
            lt = "CONTINUOUS"
        doc.layers.add(name, color=col, lineweight=lw, linetype=lt)

    def add_rect(x1, z1, x2, z2, layer, closed=True):
        return msp.add_lwpolyline(rect_pts(x1, z1, x2, z2), close=closed, dxfattribs={"layer": layer})

    def add_wall(x1, z1, x2, z2, t=0.15):
        if abs(x2 - x1) >= abs(z2 - z1):
            lo, hi = min(x1, x2), max(x1, x2)
            zc = (z1 + z2) / 2
            add_rect(lo, zc - t / 2, hi, zc + t / 2, "A-WALLS")
        else:
            lo, hi = min(z1, z2), max(z1, z2)
            xc = (x1 + x2) / 2
            add_rect(xc - t / 2, lo, xc + t / 2, hi, "A-WALLS")

    def add_line(x1, z1, x2, z2, layer):
        msp.add_line(pt(x1, z1), pt(x2, z2), dxfattribs={"layer": layer})

    def add_circle(x, z, r_m, layer):
        msp.add_circle(pt(x, z), r_m * 1000.0, dxfattribs={"layer": layer})

    def add_text(txt, x, z, h_mm=145, layer="A-TEXT", align="MIDDLE_CENTER", rot=0):
        lines = str(txt).split("\n")
        step_m = (h_mm * 1.45) / 1000.0
        pos_map = {
            "MIDDLE_CENTER": ezdxf.enums.TextEntityAlignment.MIDDLE_CENTER,
            "MIDDLE_LEFT":   ezdxf.enums.TextEntityAlignment.MIDDLE_LEFT,
            "LEFT":          ezdxf.enums.TextEntityAlignment.LEFT,
            "TOP_LEFT":      ezdxf.enums.TextEntityAlignment.TOP_LEFT,
        }
        al = pos_map.get(align, ezdxf.enums.TextEntityAlignment.MIDDLE_CENTER)
        y_off0 = -step_m * (len(lines) - 1) / 2.0
        for i, line in enumerate(lines):
            t = msp.add_text(line, dxfattribs={"layer": layer, "height": h_mm, "rotation": rot})
            tx, ty = pt(x, z + y_off0 + i * step_m)
            t.set_placement((tx, ty), align=al)

    def add_door(x, z, width, orient="H", swing="NE", label=""):
        """Draw door opening leaf + 90-degree swing arc."""
        hx, hz = pt(x, z)
        r = width * 1000.0
        # Orientation angle (degrees in CAD XY)
        angles = {
            "H_SE": (0, -90, 0),      # hinge left, opens down
            "H_NE": (0, 0, 90),       # hinge left, opens up
            "H_SW": (180, 180, 270),
            "H_NW": (180, 90, 180),
            "V_NE": (90, 0, 90),
            "V_NW": (90, 90, 180),
            "V_SE": (270, 270, 360),
            "V_SW": (270, 180, 270),
        }
        leaf_deg, a0, a1 = angles[f"{orient}_{swing}"]
        lx = hx + r * math.cos(math.radians(a0 if leaf_deg in (0, 90) else a1))
        ly = hz + r * math.sin(math.radians(a0 if leaf_deg in (0, 90) else a1))
        # Draw hinged leaf
        if swing in ("NE", "SE"):
            ang = a1 if swing == "SE" else a1
        else:
            ang = a0
        end_deg = a0 if (orient == "H" and swing == "NW") else (a1 if orient == "H" else (a0 if swing in ("NE", "NW") else a1))
        if orient == "H":
            if swing == "SE": leaf_a, sa, ea = -90, -90, 0
            elif swing == "NE": leaf_a, sa, ea = 90, 0, 90
            elif swing == "SW": leaf_a, sa, ea = -90, 180, 270
            else: leaf_a, sa, ea = 90, 90, 180
        else:
            if swing == "SE": leaf_a, sa, ea = 0, -90, 0
            elif swing == "SW": leaf_a, sa, ea = 180, 180, 270
            elif swing == "NE": leaf_a, sa, ea = 0, 0, 90
            else: leaf_a, sa, ea = 180, 90, 180
        msp.add_line((hx, hz), (hx + r * math.cos(math.radians(leaf_a)), hz + r * math.sin(math.radians(leaf_a))),
                     dxfattribs={"layer": "A-DOORS"})
        msp.add_arc((hx, hz), r, sa, ea, dxfattribs={"layer": "A-DOORS"})
        if label:
            add_text(label, x + (width * 0.45 if "E" in swing else -width * 0.45),
                     z + (0.28 if "S" in swing else -0.28), 95, "A-DOORS")

    def add_window(x1, z1, x2, z2, chajja_dir="S", panes=3, curved=True, exhaust=False):
        if abs(x2 - x1) >= abs(z2 - z1):
            lo, hi = min(x1, x2), max(x1, x2)
            zc = (z1 + z2) / 2
            add_rect(lo, zc - 0.075, hi, zc + 0.075, "A-WINDOWS")
            add_line(lo + 0.06, zc - 0.025, hi - 0.06, zc - 0.025, "A-WINDOWS")
            add_line(lo + 0.06, zc + 0.025, hi - 0.06, zc + 0.025, "A-WINDOWS")
            for i in range(1, panes):
                px = lo + (hi - lo) * i / panes
                add_line(px, zc - 0.06, px, zc + 0.06, "A-WINDOWS")
            if chajja_dir == "S":
                add_rect(lo - 0.10, zc + 0.075, hi + 0.10, zc + 0.825, "A-CHAJJA")
                add_text(f"0.75M CHAJJA + HIDDEN DRYING | CURVED {panes}-TRACK WIN ({(hi-lo)*1000:.0f}mm)", (lo + hi) / 2, zc + 0.46, 68, "A-CHAJJA")
        else:
            lo, hi = min(z1, z2), max(z1, z2)
            xc = (x1 + x2) / 2
            add_rect(xc - 0.075, lo, xc + 0.075, hi, "A-WINDOWS")
            add_line(xc - 0.025, lo + 0.06, xc - 0.025, hi - 0.06, "A-WINDOWS")
            add_line(xc + 0.025, lo + 0.06, xc + 0.025, hi - 0.06, "A-WINDOWS")
            if chajja_dir == "E":
                add_rect(xc + 0.075, lo - 0.10, xc + 0.825, hi + 0.10, "A-CHAJJA")
                add_text("0.75M CHAJJA", xc + 0.46, (lo + hi) / 2, 85, "A-CHAJJA")
            if exhaust:
                add_circle(xc, lo + 0.35, 0.14, "E-MEP-AC")
                add_text("EXH.", xc + 0.32, lo + 0.35, 85, "E-MEP-AC")

    def add_dim_h(x1, x2, z_ref, z_line, text_override=None):
        p1, p2 = pt(x1, z_ref), pt(x2, z_ref)
        _, ly = pt(0, z_line)
        d = msp.add_linear_dim(
            base=(0, ly), p1=p1, p2=p2, angle=0,
            text=text_override or f"{abs(x2 - x1)*1000:.0f}",
            dxfattribs={"layer": "A-DIMS"},
            override={"dimtxt": 110, "dimasz": 90, "dimexe": 60, "dimexo": 40, "dimgap": 45, "dimclrd": 2, "dimclre": 2, "dimclrt": 2}
        )
        d.render()

    def add_dim_v(z1, z2, x_ref, x_line, text_override=None):
        p1, p2 = pt(x_ref, z1), pt(x_ref, z2)
        lx, _ = pt(x_line, 0)
        d = msp.add_linear_dim(
            base=(lx, 0), p1=p1, p2=p2, angle=90,
            text=text_override or f"{abs(z2 - z1)*1000:.0f}",
            dxfattribs={"layer": "A-DIMS"},
            override={"dimtxt": 110, "dimasz": 90, "dimexe": 60, "dimexo": 40, "dimgap": 45, "dimclrd": 2, "dimclre": 2, "dimclrt": 2}
        )
        d.render()

    # ============================================================
    # 1. STRUCTURAL WALLS (EXACT FLAT 2 — FRD 2 COORDINATES)
    # ============================================================
    # North Living wall (100% continuous solid — NO door!)
    add_wall(-0.07, -1.77, 5.37, -1.77)
    # West Living wall segments around FRD (2) entry (-1.69..-0.79)
    add_wall(-0.07, 0.18, -0.07, 3.88)  # Shared wall w/ GP Toilet + Dining West
    # East Living wall around curved window (-1.10..0.85)
    add_wall(5.37, -1.77, 5.37, -1.10)
    add_wall(5.37, 0.85, 5.37, 1.50)
    add_window(5.37, -1.10, 5.37, 0.85, chajja_dir="E", panes=2, curved=True)
    # Living / Kitchen divider
    add_wall(3.20, 1.42, 5.37, 1.42)
    # GP Pass (1.35 x 0.90)
    add_wall(-1.50, -0.78, -0.07, -0.78)
    add_wall(-1.50, 0.18, -0.07, 0.18)
    # Exterior lobby landing outside FRD (2)
    add_rect(-0.95, -1.70, -0.07, -0.78, "A-CHAJJA")
    add_text("LOBBY (FLAT 2)", -0.52, -1.96, 95, "A-TEXT")
    # Dining / Kitchen divider (opening Z=1.95..3.35)
    add_wall(3.27, 1.35, 3.27, 1.95)
    add_wall(3.27, 3.35, 3.27, 3.88)
    # Kitchen East wall + window (NO chimney, window exhaust!)
    add_wall(6.62, 1.42, 6.62, 1.95)
    add_wall(6.62, 3.35, 6.62, 3.88)
    add_window(6.62, 1.95, 6.62, 3.35, chajja_dir="E", panes=2, curved=False, exhaust=True)
    # Kitchen South wall starts at X=4.28 so Parents Passage (3.35..4.25) is OPEN!
    add_wall(4.28, 3.88, 6.62, 3.88)
    add_wall(-0.07, 3.88, 2.30, 3.88)
    # Toilets & Passages
    add_wall(-0.07, 3.88, -0.07, 5.27)
    add_wall(2.22, 3.88, 2.22, 4.18)
    add_wall(2.22, 4.92, 2.22, 5.27)
    add_wall(3.27, 3.88, 3.27, 5.27)
    add_wall(4.32, 3.88, 4.32, 4.18)
    add_wall(4.32, 4.92, 4.32, 5.27)
    add_wall(6.62, 3.88, 6.62, 5.27)
    add_wall(-0.07, 5.27, 2.32, 5.27)
    add_wall(3.15, 5.27, 3.40, 5.27)
    add_wall(4.23, 5.27, 6.62, 5.27)
    # Marvel Room + Full-Wall Curved South Window
    add_wall(-0.07, 5.27, -0.07, 9.40)
    add_wall(3.27, 5.27, 3.27, 9.40)
    add_wall(-0.07, 9.40, 0.14, 9.40)
    add_wall(3.06, 9.40, 3.27, 9.40)
    add_window(0.14, 9.40, 3.06, 9.40, chajja_dir="S", panes=3, curved=True)
    # Parents Room + Full-Wall Curved South Window
    add_wall(6.62, 5.27, 6.62, 9.40)
    add_wall(3.27, 9.40, 3.49, 9.40)
    add_wall(6.41, 9.40, 6.62, 9.40)
    add_window(3.49, 9.40, 6.41, 9.40, chajja_dir="S", panes=3, curved=True)
    # Grandparents Room + Full-Wall Curved South Window
    add_wall(-4.90, -0.85, -1.42, -0.85)
    add_wall(-4.90, -0.85, -4.90, 3.59)
    add_wall(-4.90, 3.59, -4.68, 3.59)
    add_wall(-1.64, 3.59, -1.42, 3.59)
    add_window(-4.68, 3.59, -1.64, 3.59, chajja_dir="S", panes=3, curved=True)
    add_wall(-1.42, 0.18, -1.42, 3.59)
    # GP Toilet
    add_wall(-1.35, 0.18, -1.35, 2.38)
    add_wall(-1.35, 2.38, -0.07, 2.38)

    # ============================================================
    # 2. DOORS (WITH SWING ARCS & LABELS)
    # ============================================================
    add_door(-0.07, -1.69, 0.90, orient="V", swing="SE", label="D1")  # FRD (2) Main Entrance
    add_door(2.22, 4.19, 0.72, orient="V", swing="SW", label="D5")    # Marvel Toilet
    add_door(4.32, 4.19, 0.72, orient="V", swing="SE", label="D5")    # Parents Toilet
    add_door(2.32, 5.27, 0.82, orient="H", swing="SE", label="D2")    # Marvel Room
    add_door(4.22, 5.27, 0.82, orient="H", swing="SW", label="D3")    # Parents Room
    add_door(-1.42, -0.70, 0.80, orient="V", swing="SW", label="D4")  # Grandparents Room
    add_door(-1.02, 0.18, 0.68, orient="H", swing="SE", label="D5")   # GP Toilet

    # ============================================================
    # 3. FURNITURE, WARDROBES, KITCHEN & SANITARY FIXTURES
    # ============================================================
    # Foyer Ganesh Niche & Shoe Bench
    add_rect(0.28, -1.70, 1.15, -1.34, "I-FURNITURE")
    add_text("FOYER/SHOE", 0.72, -1.52, 75, "I-FURNITURE")
    # TV Console (North Wall) + Glass Trophy Tower
    add_rect(2.81, -1.68, 4.89, -1.30, "I-FURNITURE")
    add_text("TV UNIT (65\" + FLOATING DRAWERS)", 3.85, -1.49, 80, "I-FURNITURE")
    add_rect(4.86, -1.66, 5.26, -1.30, "I-FURNITURE")
    add_text("GLASS", 5.06, -1.48, 65, "I-FURNITURE")
    # 4-Seater Storage Sofa (South Wall, facing North TV!)
    add_rect(3.17, 0.47, 5.19, 1.33, "I-FURNITURE")
    add_text("4-SEATER STORAGE SOFA", 4.18, 0.90, 90, "I-FURNITURE")
    # Coffee Table
    add_rect(3.52, -0.50, 4.52, 0.06, "I-FURNITURE")
    # Convertible 2-Seater Swing (Jhula) w/ Swivel Circle
    add_rect(1.43, 1.06, 2.67, 1.64, "I-FURNITURE")
    add_circle(2.05, 1.35, 0.72, "E-LIGHTING")
    add_text("SWING / JHULA\n(SWIVEL)", 2.05, 1.35, 72, "I-FURNITURE")
    # Mandir / Temple beside Dining (shared GP wall)
    add_rect(0.00, 0.50, 0.44, 1.54, "I-WARDROBES")
    add_text("MANDIR\nJAALI", 0.22, 1.02, 75, "I-WARDROBES")
    # Rajasthani Foldable Dining Table + 2 Khatlo Benches
    add_rect(0.16, 2.35, 1.44, 3.15, "I-FURNITURE")
    add_text("FOLDABLE\nTABLE", 0.80, 2.75, 78, "I-FURNITURE")
    add_rect(0.23, 1.84, 1.41, 2.32, "I-FURNITURE")
    add_text("KHATLO + DRW", 0.82, 2.08, 70, "I-FURNITURE")
    add_rect(0.23, 3.18, 1.41, 3.66, "I-FURNITURE")
    add_text("KHATLO + DRW", 0.82, 3.42, 70, "I-FURNITURE")

    # KITCHEN (Fridge at FAR EAST END, NO chimney, 3-burner stove!)
    add_rect(3.35, 1.50, 5.85, 2.10, "I-KITCHEN")
    add_rect(4.22, 1.56, 4.98, 2.04, "I-KITCHEN")
    for bx, bz in [(4.38, 1.80), (4.60, 1.70), (4.82, 1.84)]:
        add_circle(bx, bz, 0.06, "I-KITCHEN")
    add_text("3-BURNER HOB (NO CHIMNEY)", 4.60, 1.96, 65, "I-KITCHEN")
    add_rect(5.88, 1.50, 6.54, 2.12, "I-KITCHEN")
    add_text("FRIDGE", 6.21, 1.81, 80, "I-KITCHEN")
    add_rect(4.28, 3.20, 4.56, 3.80, "I-KITCHEN")
    add_text("PAN", 4.42, 3.50, 62, "I-KITCHEN")
    add_rect(4.58, 3.20, 5.24, 3.80, "I-KITCHEN")
    add_text("OTG/MW\nAIRFRY", 4.91, 3.50, 62, "I-KITCHEN")
    add_rect(5.26, 3.20, 6.55, 3.80, "I-KITCHEN")
    add_rect(5.64, 3.28, 6.26, 3.72, "P-SANITARY")
    add_text("SINK", 5.95, 3.50, 75, "P-SANITARY")

    # MARVEL ROOM (Wardrobe West, Gaming Desk East, Iron Man Face North!)
    add_rect(0.02, 5.44, 0.54, 8.60, "I-WARDROBES")
    add_line(0.28, 5.44, 0.28, 8.60, "I-WARDROBES")
    add_text("SLIDING WARDROBE + LOFT (3160×520)", 0.28, 7.02, 62, "I-WARDROBES", rot=90)
    add_rect(0.02, 8.65, 0.54, 9.19, "I-WARDROBES")
    add_text("MIRROR", 0.28, 8.92, 56, "I-WARDROBES")
    add_rect(0.87, 5.42, 2.33, 7.34, "I-FURNITURE")
    add_text("QUEEN BED\n(HYDRAULIC\nSTORAGE)", 1.60, 6.42, 76, "I-FURNITURE")
    add_rect(1.18, 5.36, 2.02, 5.56, "E-LIGHTING")
    add_text("IRON MAN RGB", 1.60, 5.66, 56, "E-LIGHTING")
    add_rect(2.63, 7.41, 3.17, 8.89, "I-FURNITURE")
    add_text("GAMING DESK", 2.90, 8.15, 62, "I-FURNITURE", rot=90)
    add_circle(2.38, 8.12, 0.24, "I-FURNITURE")
    add_circle(0.84, 8.92, 0.18, "I-FURNITURE")

    # PARENTS ROOM (Wardrobe East, Foldable Desk West, 1 Shared Stool!)
    add_rect(6.01, 5.44, 6.53, 8.56, "I-WARDROBES")
    add_line(6.27, 5.44, 6.27, 8.56, "I-WARDROBES")
    add_text("SLIDING WARDROBE + LOFT (3120×520)", 6.27, 7.00, 62, "I-WARDROBES", rot=90)
    add_rect(6.13, 8.62, 6.53, 9.22, "I-WARDROBES")
    add_text("VANITY", 6.33, 8.92, 54, "I-WARDROBES")
    add_rect(4.26, 5.41, 5.78, 7.35, "I-FURNITURE")
    add_text("ROYAL BED\n(UNDER-BED\nSTORAGE)", 5.02, 6.42, 76, "I-FURNITURE")
    add_rect(3.37, 7.61, 3.87, 8.49, "I-FURNITURE")
    add_text("FOLD DESK", 3.62, 8.05, 58, "I-FURNITURE", rot=90)
    add_circle(4.02, 8.05, 0.18, "I-FURNITURE")
    add_text("1 STOOL", 4.02, 8.38, 52, "I-FURNITURE")

    # GRANDPARENTS ROOM (Wardrobe West, NO chair/ottoman!)
    add_rect(-4.80, -0.62, -4.28, 2.62, "I-WARDROBES")
    add_line(-4.54, -0.62, -4.54, 2.62, "I-WARDROBES")
    add_text("SLIDING WARDROBE + LOFT (3240×520)", -4.54, 1.00, 62, "I-WARDROBES", rot=90)
    add_rect(-4.80, 2.75, -4.40, 3.33, "I-WARDROBES")
    add_text("VANITY", -4.60, 3.04, 60, "I-WARDROBES")
    add_circle(-4.18, 3.04, 0.18, "I-FURNITURE")
    add_rect(-3.70, -0.67, -2.14, 1.27, "I-FURNITURE")
    add_text("LOW ERGONOMIC BED\n(DRAWERS + NIGHTLIGHT)", -2.92, 0.30, 82, "I-FURNITURE")
    add_rect(-4.11, -0.67, -3.77, -0.33, "I-FURNITURE")
    add_rect(-2.07, -0.67, -1.73, -0.33, "I-FURNITURE")
    add_rect(-2.24, -0.72, -1.68, 1.22, "E-LIGHTING")  # Anti-slip runner strip!
    add_text("ANTI-SLIP STRIP", -1.96, 1.55, 60, "E-LIGHTING")

    # BATHROOM FIXTURES (3 Detailed Washrooms!)
    # Marvel Toilet (2.15 x 1.25)
    add_rect(0.02, 3.97, 0.74, 5.18, "P-SANITARY")   # Wet shower tray
    add_line(0.74, 4.02, 0.74, 5.02, "P-SANITARY")   # Glass partition
    add_rect(0.84, 4.00, 1.22, 4.50, "P-SANITARY")   # WC
    add_rect(1.30, 3.98, 1.88, 4.36, "P-SANITARY")   # Vanity
    add_circle(1.59, 4.17, 0.14, "P-SANITARY")       # Basin
    # Parents Toilet (2.15 x 1.25)
    add_rect(5.81, 3.97, 6.53, 5.18, "P-SANITARY")
    add_line(5.81, 4.02, 5.81, 5.02, "P-SANITARY")
    add_rect(5.32, 4.00, 5.70, 4.50, "P-SANITARY")
    add_rect(4.66, 3.98, 5.24, 4.36, "P-SANITARY")
    add_circle(4.95, 4.17, 0.14, "P-SANITARY")
    # GP Toilet (1.20 x 2.15)
    add_rect(-1.25, 1.60, -0.09, 2.31, "P-SANITARY") # Shower end
    add_line(-1.20, 1.60, -0.35, 1.60, "P-SANITARY")
    add_rect(-0.52, 0.85, -0.10, 1.25, "P-SANITARY") # WC + grab bar
    add_rect(-0.48, 0.25, -0.10, 0.78, "P-SANITARY") # Vanity

    # ============================================================
    # 4. MEP: 5 SPLIT ACs + 5 CEILING FANS (1200mm Ø SWEEP)
    # ============================================================
    # Oriented Wall-Mounted Split ACs!
    # AC-1: Vertical on East Living Wall above window
    add_rect(5.07, -0.60, 5.29, 0.30, "E-MEP-AC")
    add_text("AC-1", 4.86, -0.15, 64, "E-MEP-AC", rot=90)
    # AC-2: Vertical on West Dining Wall above jharokha arch
    add_rect(0.01, 2.30, 0.23, 3.20, "E-MEP-AC")
    add_text("AC-2", 0.34, 2.75, 62, "E-MEP-AC", rot=90)
    # AC-3/4/5: Horizontal above curved South bedroom windows
    for ax, az, lbl in [
        (1.60, 9.20, "AC-3 (OVER WIN)"),
        (4.95, 9.20, "AC-4 (OVER WIN)"),
        (-3.16, 3.40, "AC-5 (OVER WIN)"),
    ]:
        add_rect(ax - 0.45, az - 0.11, ax + 0.45, az + 0.11, "E-MEP-AC")
        add_text(lbl, ax, az - 0.24, 62, "E-MEP-AC")

    fan_list = [
        (1.60, -0.25, "FAN 1"),
        (4.05, -0.25, "FAN 2"),
        (5.15, 2.65, "FAN 3"),
        (1.60, 7.35, "FAN 4"),
        (4.95, 7.35, "FAN 5"),
        (-3.16, 1.35, "FAN (GP)"),
    ]
    for fx, fz, flbl in fan_list:
        add_circle(fx, fz, 0.56, "E-LIGHTING")
        add_circle(fx, fz, 0.08, "E-MEP-AC")
        add_text(flbl, fx, fz + 0.24, 62, "E-MEP-AC")

    # ============================================================
    # 5. ROOM TITLES & EXACT CLEAR DIMENSIONS
    # ============================================================
    rooms = [
        ("LIVING / HALL", "5.30 × 3.05 m (16.17 m²)", "Herringbone Vinyl Paper", 2.65, -0.58),
        ("DINING", "3.20 × 2.45 m (7.84 m²)", "Rajasthani Foldable + Khatlo", 1.98, 2.62),
        ("KITCHEN", "3.20 × 2.30 m (7.36 m²)", "Terrazzo Vinyl · NO Chimney", 4.95, 2.68),
        ("MARVEL ROOM", "3.20 × 3.98 m (12.74 m²)", "Slate Hex Vinyl · RGB Only", 1.60, 7.98),
        ("PARENTS MASTER", "3.20 × 3.98 m (12.74 m²)", "Cream-Gold Travertine Vinyl", 4.95, 7.98),
        ("GRANDPARENTS", "3.32 × 4.30 m (14.28 m²)", "Anti-Slip Oak Vinyl · Safe", -3.16, 2.15),
        ("TOILET", "2.15 × 1.25 m", "Matte Black Fittings", 1.25, 4.78),
        ("TOILET", "2.15 × 1.25 m", "Brushed Brass Fittings", 5.20, 4.78),
        ("TOILET", "1.20 × 2.15 m", "Brass + Grab Bars", -0.78, 1.38),
    ]
    for title, dim, sub, rx, rz in rooms:
        add_text(title, rx, rz - 0.14, 130, "A-TEXT")
        add_text(dim, rx, rz + 0.08, 92, "A-DIMS")
        add_text(sub, rx, rz + 0.25, 72, "A-TEXT")

    # ============================================================
    # 6. ARCHITECTURAL DIMENSION STRINGS (MM)
    # ============================================================
    add_dim_h(0.00, 3.20, 9.40, 10.65, "3200 (MARVEL)")
    add_dim_h(3.35, 6.55, 9.40, 10.65, "3200 (PARENTS)")
    add_dim_h(-0.07, 6.62, 9.40, 11.20, "6690 OVERALL BLOCK WIDTH")
    add_dim_h(0.00, 5.30, -1.77, -2.55, "5300 (LIVING)")
    add_dim_h(-4.82, -1.50, -0.85, -2.10, "3320 (GRANDPARENTS)")
    add_dim_v(-1.70, 1.35, 5.37, 7.80, "3050 (LIVING)")
    add_dim_v(1.50, 3.80, 6.62, 7.80, "2300 (KIT)")
    add_dim_v(3.95, 5.20, 6.62, 7.80, "1250 (TOILET)")
    add_dim_v(5.35, 9.33, 6.62, 7.80, "3980 (BED)")
    add_dim_v(-0.78, 3.52, -4.90, -5.65, "4300 (GP BED)")

    # ============================================================
    # 7. SHEET BORDER, TITLE BLOCK, DOOR SCHEDULE & NOTES
    # ============================================================
    add_rect(-6.35, -3.10, 11.95, 11.95, "A-TITLE")
    # Right-side Title & Specification Block
    add_rect(8.45, -3.10, 11.95, 11.95, "A-TITLE")
    add_text("FLAT 2 (FRD 2)", 10.20, -2.45, 220, "A-TITLE")
    add_text("INTERIOR & MEP WORKING PLAN", 10.20, -1.95, 120, "A-DIMS")
    add_text("R.C.A: 87.40 SQ.M | C.A: 83.71 SQ.M", 10.20, -1.45, 98, "A-TEXT")
    add_text("UNITS: MILLIMETERS (1:1 MODEL SCALE)", 10.20, -1.05, 88, "A-TEXT")

    notes = [
        "DOOR SCHEDULE:",
        "D1: 900mm FRD(2) Fluted Walnut + Smart Lock",
        "D2: 820mm Marvel (Charcoal Inner / Crimson)",
        "D3: 820mm Parents (Ivory Fluted / Brass)",
        "D4: 800mm Grandparents (Teak / Easy-Grip)",
        "D5: 680-720mm WPC Waterproof Bath Doors",
        "",
        "WINDOW & CHAJJA SPEC:",
        "- Full-wall CURVED-CORNER 3-track sliding",
        "  bronze frames across all 3 bedrooms",
        "- 750mm exterior chajja w/ invisible drying",
        "- Concealed interior pelmet drying rods",
        "- Interactive double-track curtain rods",
        "",
        "MEP & FIRE SAFETY:",
        "- False ceiling drop: 2750mm clear height",
        "- Conceal red fire-sprinkler pipes cleanly;",
        "  extend sprinkler heads flush per fire code",
        "- All bedroom split ACs above South window",
        "  for direct copper/drain ducting to chajja",
        "- Kitchen: STRICTLY NO CHIMNEY; use 200mm",
        "  silent glass-mount window exhaust fan",
        "- Kitchen 3-burner gas hob (existing pipe)",
        "- RGB lighting ONLY in Marvel Room + Iron Man",
        "  LED eyes; rest of house 2-3 tone (no RGB)",
        "- Swing/Jhula anchor: RCC beam, 1000kg rated",
        "",
        "LEGEND:",
        "WHITE: 150mm Masonry / RCC Walls",
        "CYAN: Curved Sliding Windows",
        "ORANGE: Doors & 90-deg Swing Arcs",
        "MAGENTA: Full-Wall Sliding Wardrobes/Lofts",
        "YELLOW: Kitchen Counters & Dimensions",
        "RED: Split ACs & Ceiling Fans",
        "BLUE: Furniture & Beds w/ Storage",
        "TEAL: Detailed Washroom Fixtures",
        "GREEN DASH: Lighting / Runner / Swivel",
        "",
        "NOTE: Verify all dimensions on site before",
        "fabricating carpentry, glass, or ducting.",
    ]
    y_cur = -0.35
    for line in notes:
        col = "A-DIMS" if line.endswith(":") else "A-TEXT"
        h = 105 if line.endswith(":") else 82
        add_text(line, 8.65, y_cur, h, col, align="MIDDLE_LEFT")
        y_cur += 0.285

    # Save DXF
    doc.saveas(DXF_PATH)
    print(f"Saved DXF: {DXF_PATH} ({DXF_PATH.stat().st_size} bytes)")

    # Render crisp high-resolution Blueprint PNG + Vector PDF
    fig = plt.figure(figsize=(23.4, 16.5), dpi=160)  # A2 landscape proportion
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_facecolor("#0c1220")
    fig.patch.set_facecolor("#0c1220")
    ctx = RenderContext(doc)
    out = MatplotlibBackend(ax)
    Frontend(ctx, out).draw_layout(msp, finalize=True)
    ax.set_aspect("equal")
    ax.axis("off")
    fig.savefig(PDF_PATH, format="pdf", facecolor="#0c1220")
    fig.savefig(PNG_PATH, format="png", dpi=160, facecolor="#0c1220")
    plt.close(fig)
    print(f"Saved PDF: {PDF_PATH} ({PDF_PATH.stat().st_size} bytes)")
    print(f"Saved PNG: {PNG_PATH} ({PNG_PATH.stat().st_size} bytes)")

if __name__ == "__main__":
    main()
