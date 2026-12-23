from typing import Annotated
from models import ImportReport


@request_route("/breed-imports")
@public
class BreedImportsController:
    breed_import_service: Annotated[BreedImportService, needs]

    @post_route
    @response_status(201)
    def post_breed_import(self) -> ImportReport:
        return self.breed_import_service.run()
