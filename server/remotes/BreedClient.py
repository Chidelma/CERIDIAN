from typing import Protocol


@http_client
class BreedClient(Protocol):
    @gateway({"command":["python3","server/helpers/BreedDownload.py"]})
    def download(self, address: str, seconds: float) -> dict[str, str]: ...
