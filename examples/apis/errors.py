from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException


# FastAPI answers {"detail": …}. Here, every error is {"error": "…"},
# so the frontend needs only one way to show it.
def tidy_errors(app: FastAPI):
    @app.exception_handler(HTTPException)
    def refused(request, err):
        return JSONResponse({'error': err.detail}, err.status_code, err.headers)

    @app.exception_handler(RequestValidationError)
    def not_valid(request, err):
        first = err.errors()[0]
        return JSONResponse({'error': f"{first['loc'][-1]}: {first['msg']}"}, 400)
