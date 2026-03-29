from abc import ABC, abstractmethod


class BasePDFOperation(ABC):
    @abstractmethod
    def execute(self, payload: bytes) -> bytes:
        raise NotImplementedError
