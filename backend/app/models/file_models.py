from pydantic import BaseModel


class FileUpload(BaseModel):
    """Represents a file upload request."""

    filename: str
    content: str
