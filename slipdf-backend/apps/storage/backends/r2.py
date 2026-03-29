class R2StorageBackend:
    def __init__(self, bucket: str, endpoint: str) -> None:
        self.bucket = bucket
        self.endpoint = endpoint

    def upload(self, key: str, data: bytes) -> str:
        raise NotImplementedError("R2 upload wiring is deferred to a later phase.")

    def download(self, key: str) -> bytes:
        raise NotImplementedError("R2 download wiring is deferred to a later phase.")

    def delete(self, key: str) -> None:
        raise NotImplementedError("R2 delete wiring is deferred to a later phase.")
