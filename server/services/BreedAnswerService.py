import json


@service
class BreedAnswerService:
    _MOST_CHARACTERS = 100
    _SUCCESS = 'success'
    _REJECTED = 'The answer of the breed service is not a list of breeds.'

    def read(self, body: str) -> dict[str, list[str]]:
        answer = self._require_object(self._parse(body))
        self._require(answer.get('status') == self._SUCCESS)
        breeds = self._require_object(answer.get('message'))
        self._require(len(breeds) > 0)
        self._require(all(map(self._is_name_list, [list(breeds), *breeds.values()])))
        return breeds

    def _parse(self, body: str) -> object:
        try:
            return json.loads(body)
        except (ValueError, RecursionError) as error:
            raise BreedAnswerRejected(self._REJECTED) from error

    def _require_object(self, value: object) -> dict[str, object]:
        if type(value) is not dict:
            raise BreedAnswerRejected(self._REJECTED)
        return value

    def _require(self, right: bool) -> None:
        if not right:
            raise BreedAnswerRejected(self._REJECTED)

    def _is_name_list(self, names: object) -> bool:
        return type(names) is list and all(map(self._is_name, names))

    def _is_name(self, name: object) -> bool:
        text = str(name)
        return all((type(name) is str, text.isprintable(), text.strip() != '', len(text) <= self._MOST_CHARACTERS))
