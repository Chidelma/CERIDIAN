from models import Problem


@error_handler
class ProblemErrorHandler:
    @handles_error
    @response_status(502)
    def report_source(self, error: BreedSourceFailed) -> Problem:
        return Problem('breed-source-failed', str(error))

    @handles_error
    @response_status(504)
    def report_slow_source(self, error: BreedSourceSlow) -> Problem:
        return Problem('breed-source-slow', str(error))

    @handles_error
    @response_status(502)
    def report_answer(self, error: BreedAnswerRejected) -> Problem:
        return Problem('breed-answer-rejected', str(error))

    @handles_error
    def report_failure(self, error: UnexpectedError) -> Problem:
        return Problem('unexpected-error', f'The request failed. Reference: {error.reference}')
