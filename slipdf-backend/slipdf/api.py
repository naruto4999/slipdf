from ninja import NinjaAPI

api = NinjaAPI(title="Slipdf API")

from apps.jobs.api import router as jobs_router
from apps.tools.pdf.api import router as pdf_router

api.add_router("", jobs_router)
api.add_router("", pdf_router)
