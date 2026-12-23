import json
import os
from typing import Annotated


@service
class BreedSourceService:
    _READ = 'read'
    _FAILED = 'The breed service could not be read.'
    _SLOW = 'The breed service did not answer in time.'
    _LARGE = 'The answer of the breed service is too large.'

    breed_client: Annotated[BreedClient, needs]

    def fetch(self) -> str:
        settings = json.loads(os.environ['KYCKR_APPLICATION_JSON'])['yon']['breeds']
        answer = self.breed_client.download(settings['source'], settings['seconds'])
        self._require_read(answer['outcome'])
        return answer['body']

    def _require_read(self, outcome: str) -> None:
        if outcome != self._READ:
            raise self._problem(outcome)

    def _problem(self, outcome: str) -> Exception:
        problems = {'slow': BreedSourceSlow(self._SLOW), 'large': BreedAnswerRejected(self._LARGE)}
        return problems.get(outcome, BreedSourceFailed(self._FAILED))
