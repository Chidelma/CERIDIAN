@Test(BreedTestSetup, {"partition":"tests"})
class BreedAnswerServiceTest:
    def test_reads_the_breeds(self) -> None:
        breeds = {'hound': ['afghan', 'basset'], 'pug': []}
        Assert.equals(breeds, BreedAnswerService().read('{"status":"success","message":{"hound":["afghan","basset"],"pug":[]}}'))

    @ValueSource(["", "<html>", "[]", "null", "{}"])
    def test_refuses_another_shape(self, body: str) -> None:
        Assert.equals(True, self._refuses(body))

    def test_refuses_a_very_deep_answer(self) -> None:
        Assert.equals(True, self._refuses('[' * 200000))

    def test_refuses_an_answer_without_success(self) -> None:
        Assert.equals(True, self._refuses('{"status":"error","message":{"pug":[]}}'))

    @ValueSource(["null", "[]", "{}", "{\"\":[]}", "{\" \":[]}", "{\"a\\nb\":[]}", "{\"\\ud800\":[]}", "{\"pug\":null}", "{\"pug\":\"ab\"}", "{\"pug\":[1]}", "{\"pug\":[\"\"]}"])
    def test_refuses_wrong_breeds(self, breeds: str) -> None:
        Assert.equals(True, self._refuses('{"status":"success","message":' + breeds + '}'))

    def test_refuses_a_long_name(self) -> None:
        Assert.equals(True, self._refuses('{"status":"success","message":{"' + 'x' * 101 + '":[]}}'))

    def _refuses(self, body: str) -> bool:
        try:
            BreedAnswerService().read(body)
        except BreedAnswerRejected:
            return True
        return False
