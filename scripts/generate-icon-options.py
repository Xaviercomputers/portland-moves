from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets/branding/icon-options"
OUT.mkdir(parents=True, exist_ok=True)
SIZE = 1024
GREEN = (20, 66, 54)
GREEN_DARK = (12, 48, 39)
TERRACOTTA = (181, 79, 61)
WHITE = (255, 255, 255)
FONT = ImageFont.truetype(
    str(ROOT / "node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf"),
    410,
)
ROSE = chr(61004)


def backdrop():
    image = Image.new("RGB", (SIZE, SIZE), GREEN)
    pixels = image.load()
    for y in range(SIZE):
        for x in range(SIZE):
            distance = min(1.0, ((x - 512) ** 2 + (y - 465) ** 2) ** 0.5 / 760)
            pixels[x, y] = tuple(
                round(GREEN[i] * (1 - distance * 0.32) + GREEN_DARK[i] * distance * 0.32)
                for i in range(3)
            )
    return image


def rose(draw, center_y, color=WHITE, font=FONT):
    bbox = draw.textbbox((0, 0), ROSE, font=font)
    width, height = bbox[2] - bbox[0], bbox[3] - bbox[1]
    draw.text(((SIZE - width) / 2 - bbox[0], center_y - height / 2 - bbox[1]), ROSE, font=font, fill=color)


def hollow_node(draw, x, y, outer, inner):
    draw.ellipse((x - 31, y - 31, x + 31, y + 31), fill=outer)
    draw.ellipse((x - 13, y - 13, x + 13, y + 13), fill=inner)


# Option 1: the website badge grows directly into a terracotta transit route.
image = backdrop()
draw = ImageDraw.Draw(image)
draw.ellipse((190, 105, 834, 749), fill=TERRACOTTA)
draw.rounded_rectangle((491, 708, 533, 824), radius=21, fill=TERRACOTTA)
draw.line([(512, 807), (628, 847), (628, 927)], fill=TERRACOTTA, width=42, joint="curve")
rose(draw, 417)
hollow_node(draw, 628, 850, TERRACOTTA, GREEN_DARK)
hollow_node(draw, 628, 930, TERRACOTTA, GREEN_DARK)
image.save(OUT / "option-1-connected-badge.png", "PNG", optimize=True)


# Option 2: a white route stem connects directly to the white rose inside the badge.
image = backdrop()
draw = ImageDraw.Draw(image)
draw.ellipse((190, 100, 834, 744), fill=TERRACOTTA)
rose(draw, 405)
draw.line([(512, 600), (512, 790), (414, 850), (414, 930)], fill=WHITE, width=38, joint="curve")
hollow_node(draw, 512, 742, WHITE, TERRACOTTA)
hollow_node(draw, 414, 852, WHITE, GREEN_DARK)
hollow_node(draw, 414, 932, WHITE, GREEN_DARK)
image.save(OUT / "option-2-white-route.png", "PNG", optimize=True)


# Option 3: an open rose mark with its bottom point becoming the route itself.
image = backdrop()
draw = ImageDraw.Draw(image)
large_font = ImageFont.truetype(
    str(ROOT / "node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf"),
    520,
)
rose(draw, 380, TERRACOTTA, large_font)
draw.line([(512, 600), (512, 730), (610, 792), (610, 915)], fill=TERRACOTTA, width=46, joint="curve")
hollow_node(draw, 512, 707, TERRACOTTA, GREEN_DARK)
hollow_node(draw, 610, 794, TERRACOTTA, GREEN_DARK)
hollow_node(draw, 610, 918, TERRACOTTA, GREEN_DARK)
image.save(OUT / "option-3-open-rose-route.png", "PNG", optimize=True)


# Option 4: a minimal open rose whose base becomes a single transit line.
image = backdrop()
draw = ImageDraw.Draw(image)
rose(draw, 385, TERRACOTTA, large_font)
draw.line([(512, 590), (512, 815)], fill=TERRACOTTA, width=44)
hollow_node(draw, 512, 710, TERRACOTTA, GREEN_DARK)
hollow_node(draw, 512, 840, TERRACOTTA, GREEN_DARK)
image.save(OUT / "option-4-rose-line.png", "PNG", optimize=True)


# Option 5: a white rose and stem with terracotta station centers.
image = backdrop()
draw = ImageDraw.Draw(image)
rose(draw, 385, WHITE, large_font)
draw.line([(512, 590), (512, 815)], fill=WHITE, width=42)
hollow_node(draw, 512, 710, WHITE, TERRACOTTA)
hollow_node(draw, 512, 840, WHITE, TERRACOTTA)
image.save(OUT / "option-5-white-rose-line.png", "PNG", optimize=True)


# Option 6: the rose stem branches into a small regional transit network.
image = backdrop()
draw = ImageDraw.Draw(image)
rose(draw, 365, TERRACOTTA, large_font)
draw.line([(512, 570), (512, 735), (410, 835)], fill=TERRACOTTA, width=42, joint="curve")
draw.line([(512, 735), (614, 835)], fill=TERRACOTTA, width=42, joint="curve")
hollow_node(draw, 512, 710, TERRACOTTA, GREEN_DARK)
hollow_node(draw, 405, 842, TERRACOTTA, GREEN_DARK)
hollow_node(draw, 619, 842, TERRACOTTA, GREEN_DARK)
image.save(OUT / "option-6-rose-network.png", "PNG", optimize=True)

print(OUT)
