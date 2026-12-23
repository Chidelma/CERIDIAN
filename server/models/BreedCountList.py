from dataclasses import dataclass
from models import BreedCount


@dataclass
class BreedCountList:
    breeds: list[BreedCount]
    total: int
