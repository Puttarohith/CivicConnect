import os
import uuid
import base64
from typing import Tuple, Optional

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
BUCKET_NAME = "civic-issue-images"

def upload_image_to_supabase(image_bytes: bytes, filename: str, mime_type: str = "image/jpeg") -> Tuple[str, Optional[str]]:
    """
    Uploads an image to Supabase Storage bucket 'civic-issue-images'.
    Falls back to data URL if Supabase credentials are not configured.
    """
    if SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY:
        try:
            from supabase import create_client
            supabase = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
            
            ext = filename.split(".")[-1] if "." in filename else "jpg"
            unique_path = f"{uuid.uuid4().hex}.{ext}"
            
            # Upload file
            res = supabase.storage.from_(BUCKET_NAME).upload(
                path=unique_path,
                file=image_bytes,
                file_options={"content-type": mime_type}
            )
            
            # Get public URL
            public_url = supabase.storage.from_(BUCKET_NAME).get_public_url(unique_path)
            return public_url, unique_path
        except Exception as e:
            print(f"Supabase storage upload error: {e}. Falling back to inline image encoding.")

    # Fallback inline Base64 data URI
    b64_str = base64.b64encode(image_bytes).decode('utf-8')
    data_url = f"data:{mime_type};base64,{b64_str}"
    return data_url, None
