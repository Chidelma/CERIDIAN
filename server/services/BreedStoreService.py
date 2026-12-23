import json
from typing import Annotated
from models import BreedCount


@service
class BreedStoreService:
    _PAGE_SIZE = 100
    _SAVE = '''INSERT INTO breeds (name, sub_breeds, sub_breed_count)
        SELECT key, value, json_array_length(value) FROM json_each(?) WHERE true
        ON CONFLICT (name) DO UPDATE SET
        sub_breeds = excluded.sub_breeds, sub_breed_count = excluded.sub_breed_count'''
    _PAGE = 'SELECT name, sub_breed_count FROM breeds WHERE name > ? ORDER BY name LIMIT ?'

    data_source: Annotated[DataSource, needs]

    def save(self, breeds: dict[str, list[str]]) -> None:
        self.data_source.execute(self._SAVE, [json.dumps(breeds)])

    def read_counts(self) -> list[BreedCount]:
        return self._read_after('')

    def _read_after(self, name: str) -> list[BreedCount]:
        rows = self.data_source.query(self._PAGE, [name, self._PAGE_SIZE])
        counts = list(map(self._count, rows))
        if len(rows) < self._PAGE_SIZE:
            return counts
        return counts + self._read_after(counts[-1].breed)

    def _count(self, row: dict[str, object]) -> BreedCount:
        return BreedCount(row['name'], row['sub_breed_count'])
