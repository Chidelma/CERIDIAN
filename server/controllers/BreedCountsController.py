from typing import Annotated
from models import BreedCountList


@request_route("/breed-counts")
@public
class BreedCountsController:
    breed_store_service: Annotated[BreedStoreService, needs]

    @get_route
    def get_breed_counts(self) -> BreedCountList:
        breeds = self.breed_store_service.read_counts()
        return BreedCountList(breeds, len(breeds))
