from models import ImportReport


@Test(BreedTestSetup, {"partition":"tests"})
class BreedImportServiceTest:
    def test_saves_the_breeds_that_it_read(self) -> None:
        saved = []
        source = type('Source', (), {'fetch': lambda self: '{"status":"success","message":{"pug":[]}}'})()
        store = type('Store', (), {'save': lambda self, breeds: saved.append(breeds)})()
        report = BreedImportService(source, BreedAnswerService(), store).run()
        Assert.equals(ImportReport(1), report)
        Assert.equals([{'pug': []}], saved)
