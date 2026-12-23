import os


@Test(BreedTestSetup, {"partition":"tests"})
class BreedSourceServiceTest:
    def test_asks_the_address_of_the_settings(self) -> None:
        Assert.equals('http://service/ 3', self._fetch(lambda self, address, seconds: {'outcome': 'read', 'body': f'{address} {seconds}'}))

    def test_names_each_failure(self) -> None:
        Assert.equals('BreedSourceSlow', self._fetch(lambda self, address, seconds: {'outcome': 'slow'}))
        Assert.equals('BreedSourceFailed', self._fetch(lambda self, address, seconds: {'outcome': 'failed'}))
        Assert.equals('BreedAnswerRejected', self._fetch(lambda self, address, seconds: {'outcome': 'large'}))

    def _fetch(self, download: object) -> str:
        os.environ['KYCKR_APPLICATION_JSON'] = '{"yon":{"breeds":{"source":"http://service/","seconds":3}}}'
        try:
            return BreedSourceService(type('Client', (), {'download': download})()).fetch()
        except (BreedSourceSlow, BreedSourceFailed, BreedAnswerRejected) as error:
            return type(error).__name__
