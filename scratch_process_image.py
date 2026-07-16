import os
from PIL import Image

def remove_background():
    img_path = r"c:\Users\sande\Desktop\expense-splitting app\frontend\public\wallet.png"
    if not os.path.exists(img_path):
        print("Image not found at path:", img_path)
        return
        
    img = Image.open(img_path)
    img = img.convert("RGBA")
    width, height = img.size
    
    # Load pixels into local memory array for speed and reliability
    pixels = list(img.getdata())
    new_pixels = []
    
    for idx, pixel in enumerate(pixels):
        r, g, b, a = pixel
        
        # Calculate saturation
        max_val = max(r, g, b)
        min_val = min(r, g, b)
        sat = max_val - min_val
        
        # Background is neutral grey with low saturation.
        # The wallet itself is saturated cyan/green, coins are pink/gold.
        # Only the white metal rim has low saturation, but it is extremely bright (r, g, b > 225)
        # Therefore, any pixel with low saturation and brightness below 225 is background!
        is_bg = False
        if sat < 26:
            if max_val < 225:
                is_bg = True
                
        if is_bg:
            new_pixels.append((0, 0, 0, 0)) # Completely transparent
        else:
            new_pixels.append(pixel)
            
    img.putdata(new_pixels)
    img.save(img_path, "PNG")
    print("Successfully re-processed image with wide range transparency!")

if __name__ == "__main__":
    remove_background()
