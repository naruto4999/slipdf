from pathlib import Path

from django.conf import settings

from apps.storage.backends.base import StorageBackend
from apps.storage.backends.local import LocalStorageBackend
from apps.storage.backends.r2 import R2StorageBackend


class StorageService:
    def __init__(self, backend: StorageBackend | None = None) -> None:
        self.backend = backend or self._resolve_backend()

    def upload(self, key: str, data: bytes) -> str:
        return self.backend.upload(key=key, data=data)

    def download(self, key: str) -> bytes:
        return self.backend.download(key=key)

    def delete(self, key: str) -> None:
        self.backend.delete(key=key)

    def _resolve_backend(self) -> StorageBackend:
        backend_name = getattr(settings, "STORAGE_BACKEND", "local")
        if backend_name == "r2":
            return R2StorageBackend(
                bucket=getattr(settings, "R2_BUCKET", "slipdf"),
                endpoint=getattr(settings, "R2_ENDPOINT", "https://example.invalid"),
            )
        return LocalStorageBackend(root=Path(getattr(settings, "MEDIA_ROOT", settings.BASE_DIR / "media")))
