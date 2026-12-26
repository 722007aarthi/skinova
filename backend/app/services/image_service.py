from pathlib import Path
import uuid
from fastapi import UploadFile
from app.core.config import UPLOAD_DIR

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


async def save_image(file: UploadFile) -> str:
    original_name = file.filename or "upload.jpg"
    file_extension = Path(original_name).suffix.lower() or ".jpg"
    file_name = f"{uuid.uuid4()}{file_extension}"
    file_path = UPLOAD_DIR / file_name

    content = await file.read()
    file_path.write_bytes(content)

    return str(file_path)
