from typing import Annotated
from models import ImportReport


@service
class BreedImportService:
    breed_source_service: Annotated[BreedSourceService, needs]
    breed_answer_service: Annotated[BreedAnswerService, needs]
    breed_store_service: Annotated[BreedStoreService, needs]

    def run(self) -> ImportReport:
        breeds = self.breed_answer_service.read(self.breed_source_service.fetch())
        self.breed_store_service.save(breeds)
        return ImportReport(len(breeds))
