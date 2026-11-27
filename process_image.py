import os
from PIL import Image, ImageFilter, ImageEnhance
from rembg import remove, new_session

def main():
    base_dir = r"c:\Users\hp\Desktop\hospital\images"
    orig_path = os.path.join(base_dir, "dr-ephrem-original.jpg")
    output_composite = os.path.join(base_dir, "dr-ephrem.jpg")
    output_png = os.path.join(base_dir, "dr-ephrem-transparent.png")
    output_card = os.path.join(base_dir, "dr-ephrem-card.jpg")
    bg_path = os.path.join(base_dir, "hospital_bg.jpg")

    print("Opening original doctor photo...")
    orig_img = Image.open(orig_path).convert("RGB")
    width, height = orig_img.size
    print(f"Original size: {width}x{height}")

    # Use u2netp session
    print("Initializing u2netp session...")
    session = new_session("u2netp")
    print("Extracting doctor cutout with background removal...")
    doctor_rgba = remove(orig_img, session=session)
    doctor_rgba.save(output_png)
    print("Saved transparent PNG to:", output_png)

    # Now composite onto hospital interior background
    if os.path.exists(bg_path):
        print("Compositing onto modern hospital background...")
        bg_img = Image.open(bg_path).convert("RGB")
        
        # Crop & resize background to match doctor image dimensions
        # Cover ratio: scale so bg covers width and height
        bg_w, bg_h = bg_img.size
        scale = max(width / bg_w, height / bg_h)
        new_w = int(bg_w * scale)
        new_h = int(bg_h * scale)
        bg_scaled = bg_img.resize((new_w, new_h), Image.Resampling.LANCZOS)
        
        # Center crop to width x height
        left = (new_w - width) // 2
        top = (new_h - height) // 2
        bg_cropped = bg_scaled.crop((left, top, left + width, top + height))
        
        # Apply smooth portrait depth-of-field blur to background (modern hospital bokeh)
        bg_blurred = bg_cropped.filter(ImageFilter.GaussianBlur(radius=6))
        
        # Slightly enhance lighting to match bright indoor clinical lighting
        enhancer = ImageEnhance.Brightness(bg_blurred)
        bg_adjusted = enhancer.enhance(1.05)
        
        # Composite doctor over the hospital background
        composite = bg_adjusted.convert("RGBA")
        composite.paste(doctor_rgba, (0, 0), doctor_rgba)
        
        # Convert to RGB and save high quality
        final_rgb = composite.convert("RGB")
        final_rgb.save(output_composite, "JPEG", quality=95)
        print("Successfully created modern hospital portrait:", output_composite)

        # Create close-up head/torso portrait for doctor cards
        # Crop from top ~0% to ~70% height
        crop_box = (int(width * 0.05), int(height * 0.02), int(width * 0.95), int(height * 0.70))
        card_img = final_rgb.crop(crop_box)
        card_img.save(output_card, "JPEG", quality=95)
        print("Successfully created doctor card portrait:", output_card)
    else:
        print("Hospital background missing, saving transparent cutout as dr-ephrem.jpg")
        doctor_rgba.convert("RGB").save(output_composite, "JPEG", quality=95)

    print("ALL DONE SUCCESSFULLY!")

if __name__ == "__main__":
    main()
