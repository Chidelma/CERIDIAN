from models import BreedCount


@Test(BreedTestSetup, {"partition":"tests"})
class BreedStoreServiceTest:
    _QUOTED = "quoted'; DROP TABLE breeds"

    def test_keeps_each_breed_once_with_the_newest_count(self) -> None:
        store = BreedStoreService(DataSource())
        store.save({'store-hound': ['afghan'], self._QUOTED: []})
        store.save({'store-hound': ['afghan', 'basset'], self._QUOTED: []})
        Assert.equals([BreedCount(self._QUOTED, 0), BreedCount('store-hound', 2)], self._saved(store, ['store-hound', self._QUOTED]))

    def test_lists_more_than_one_page(self) -> None:
        store = BreedStoreService(DataSource())
        names = list(map('page-{:03}'.format, range(250)))
        store.save(dict.fromkeys(names, []))
        Assert.equals(250, len(self._saved(store, names)))

    def _saved(self, store: BreedStoreService, names: list[str]) -> list[BreedCount]:
        return list(filter(lambda count: count.breed in names, store.read_counts()))
