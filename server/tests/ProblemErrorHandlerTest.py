from models import Problem


@Test(BreedTestSetup, {"partition":"tests"})
class ProblemErrorHandlerTest:
    def test_names_each_problem(self) -> None:
        handler = ProblemErrorHandler()
        Assert.equals(Problem('breed-source-failed', 'a'), handler.report_source(BreedSourceFailed('a')))
        Assert.equals(Problem('breed-source-slow', 'b'), handler.report_slow_source(BreedSourceSlow('b')))
        Assert.equals(Problem('breed-answer-rejected', 'c'), handler.report_answer(BreedAnswerRejected('c')))
        failure = type('Failure', (), {'reference': 'd'})()
        Assert.equals(Problem('unexpected-error', 'The request failed. Reference: d'), handler.report_failure(failure))
