import os
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance
import onnxruntime as ort

def main():
    model_path = r"C:\Users\hp\.u2net\u2netp.onnx"
    orig_path = r"c:\Users\hp\Desktop\hospital\images\dr-ephrem-original.jpg"
    bg_path = r"c:\Users\hp\Desktop\hospital\images\hospital_bg.jpg"
    out_png = r"c:\Users\hp\Desktop\hospital\images\dr-ephrem-transparent.png"
    out_jpg = r"c:\Users\hp\Desktop\hospital\images\dr-ephrem.jpg"
    out_card = r"c:\Users\hp\Desktop\hospital\images\dr-ephrem-card.jpg"

    print("Loading image...")
    orig_img = Image.open(orig_path).convert("RGB")
    orig_w, orig_h = orig_img.size

    print(f"Loading ONNX model from {model_path}...")
    session = ort.InferenceSession(model_path, providers=['CPUExecutionProvider'])
    input_name = session.get_inputs()[0].name
    print(f"Input name: {input_name}, shape: {session.get_inputs()[0].shape}")

    # Preprocess image to 320x320
    img_resized = orig_img.resize((320, 320), Image.Resampling.BILINEAR)
    img_np = np.array(img_resized, dtype=np.float32) / 255.0
    
    # Normalize with ImageNet mean/std
    mean = np.array([0.485, 0.456, 0.406], dtype=np.float32)
    std = np.array([0.229, 0.224, 0.225], dtype=np.float32)
    img_norm = (img_np - mean) / std

    # Transpose to (1, 3, 320, 320)
    input_tensor = np.transpose(img_norm, (2, 0, 1))
    input_tensor = np.expand_dims(input_tensor, axis=0)

    print("Running inference...")
    outputs = session.run(None, {input_name: input_tensor})
    pred = outputs[0]  # shape (1, 1, 320, 320)
    print("Inference done! Raw pred min/max:", np.min(pred), np.max(pred))

    # Normalize prediction to 0..255 mask
    mask_arr = pred[0, 0]
    mask_min = np.min(mask_arr)
    mask_max = np.max(mask_arr)
    mask_norm = (mask_arr - mask_min) / (mask_max - mask_min + 1e-8)
    
    # Sigmoid or threshold adjustment for clean edges
    mask_img = Image.fromarray((mask_norm * 255).astype(np.uint8), mode='L')
    mask_full = mask_img.resize((orig_w, orig_h), Image.Resampling.LANCZOS)
    
    # Soft threshold / contrast curve on mask to remove background cleanly
    mask_enhanced = mask_full.point(lambda p: 255 if p > 160 else (0 if p < 60 else int((p - 60) * 255 / 100)))

    # Create RGBA transparent cutout
    transparent_doc = orig_img.convert("RGBA")
    transparent_doc.putalpha(mask_enhanced)
    transparent_doc.save(out_png, "PNG")
    print(f"Saved transparent cutout to: {out_png}")

    # Now composite onto modern hospital background
    if os.path.exists(bg_path):
        print("Compositing onto modern hospital interior background...")
        bg_img = Image.open(bg_path).convert("RGB")
        
        # Cover ratio resize
        bg_w, bg_h = bg_img.size
        scale = max(orig_w / bg_w, orig_h / bg_h)
        bg_scaled = bg_img.resize((int(bg_w * scale), int(bg_h * scale)), Image.Resampling.LANCZOS)
        
        # Center crop
        left = (bg_scaled.width - orig_w) // 2
        top = (bg_scaled.height - orig_h) // 2
        bg_cropped = bg_scaled.crop((left, top, left + orig_w, top + orig_h))
        
        # Apply smooth portrait depth-of-field blur
        bg_blurred = bg_cropped.filter(ImageFilter.GaussianBlur(radius=7))
        
        # Slightly enhance brightness for clean hospital lighting
        bg_bright = ImageEnhance.Brightness(bg_blurred).enhance(1.05)
        
        # Composite
        composite = bg_bright.convert("RGBA")
        composite.paste(transparent_doc, (0, 0), transparent_doc)
        
        final_rgb = composite.convert("RGB")
        final_rgb.save(out_jpg, "JPEG", quality=95)
        print(f"Saved modern hospital composite to: {out_jpg}")

        # Head & torso close-up for doctor cards
        crop_box = (int(orig_w * 0.05), int(orig_h * 0.02), int(orig_w * 0.95), int(orig_h * 0.70))
        card_img = final_rgb.crop(crop_box)
        card_img.save(out_card, "JPEG", quality=95)
        print(f"Saved doctor card portrait to: {out_card}")

    print("ALL FINISHED SUCCESSFULLY!")

if __name__ == "__main__":
    main()

