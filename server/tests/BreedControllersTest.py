from models import BreedCount, BreedCountList, ImportReport


@Test(BreedTestSetup, {"partition":"tests"})
class BreedControllersTest:
    def test_starts_an_import(self) -> None:
        service = type('Service', (), {'run': lambda self: ImportReport(3)})()
        Assert.equals(ImportReport(3), BreedImportsController(service).post_breed_import())

    def test_lists_the_counts(self) -> None:
        store = type('Store', (), {'read_counts': lambda self: [BreedCount('hound', 7)]})()
        Assert.equals(BreedCountList([BreedCount('hound', 7)], 1), BreedCountsController(store).get_breed_counts())
