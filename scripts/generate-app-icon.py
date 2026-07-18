from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
SIZE = 1024
GREEN = (20, 66, 54)
GREEN_DARK = (14, 52, 43)
TERRACOTTA = (181, 79, 61)
WHITE = (255, 255, 255)

image = Image.new("RGB", (SIZE, SIZE), GREEN)
pixels = image.load()
for y in range(SIZE):
    for x in range(SIZE):
        distance = min(1.0, ((x - 512) ** 2 + (y - 470) ** 2) ** 0.5 / 760)
        pixels[x, y] = tuple(round(GREEN[i] * (1 - distance * 0.34) + GREEN_DARK[i] * distance * 0.34) for i in range(3))

draw = ImageDraw.Draw(image)

# The main mark matches the terracotta circular rose badge used in the website header.
draw.ellipse((182, 112, 842, 772), fill=TERRACOTTA)

font_path = ROOT / "node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf"
font = ImageFont.truetype(str(font_path), 430)
rose = chr(61004)  # Ionicons rose-outline, the exact symbol used by Brand in App.tsx.
bbox = draw.textbbox((0, 0), rose, font=font)
rose_width = bbox[2] - bbox[0]
rose_height = bbox[3] - bbox[1]
draw.text(((SIZE - rose_width) / 2 - bbox[0], 442 - rose_height / 2 - bbox[1]), rose, font=font, fill=WHITE)

# A restrained route stem preserves the transit meaning without changing the rose itself.
route_points = [(512, 758), (512, 820), (610, 850), (610, 914)]
draw.line(route_points, fill=TERRACOTTA, width=42, joint="curve")
for x, y in ((512, 802), (610, 856), (610, 925)):
    draw.ellipse((x - 31, y - 31, x + 31, y + 31), fill=TERRACOTTA)
    draw.ellipse((x - 13, y - 13, x + 13, y + 13), fill=GREEN_DARK)

output = ROOT / "assets/branding/portland-moves-icon.png"
output.parent.mkdir(parents=True, exist_ok=True)
image.save(output, "PNG", optimize=True)
print(output)
