from typing import Protocol


class StorageBackend(Protocol):
    def upload(self, key: str, data: bytes) -> str:
        ...

    def download(self, key: str) -> bytes:
        ...

    def delete(self, key: str) -> None:
        ...
