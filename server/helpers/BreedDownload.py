import http.client
import json
import sys
import time
import urllib.error
import urllib.request


class BreedDownload:
    MOST_BYTES = 262144

    def __init__(self, address: str, seconds: float) -> None:
        self._address = address
        self._seconds = seconds
        self._deadline = time.monotonic() + seconds

    def outcome(self) -> dict[str, str]:
        try:
            return {'outcome': 'read', 'body': self._download().decode()}
        except TimeoutError:
            return {'outcome': 'slow'}
        except OverflowError:
            return {'outcome': 'large'}
        except urllib.error.URLError as error:
            return {'outcome': self._name(error.reason)}
        except (OSError, ValueError, http.client.HTTPException):
            return {'outcome': 'failed'}

    def _name(self, reason: object) -> str:
        return 'slow' if isinstance(reason, TimeoutError) else 'failed'

    def _download(self) -> bytes:
        with urllib.request.urlopen(self._address, timeout=self._seconds) as answer:
            return self._read(answer)

    def _read(self, answer: http.client.HTTPResponse) -> bytes:
        body = bytearray()
        while part := answer.read1():
            body.extend(part)
            self._require_time()
            self._require_size(len(body))
        return bytes(body)

    def _require_time(self) -> None:
        if time.monotonic() > self._deadline:
            raise TimeoutError

    def _require_size(self, size: int) -> None:
        if size > self.MOST_BYTES:
            raise OverflowError


if __name__ == '__main__':
    print(json.dumps(BreedDownload(*json.load(sys.stdin)['arguments']).outcome()))
