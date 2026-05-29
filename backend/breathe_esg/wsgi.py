"""
WSGI config for breathe_esg project.
"""

import os

from django.core.wsgi import get_wsgi_application

# Default to the combined settings package which routes via DJANGO_ENV
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "breathe_esg.settings")

application = get_wsgi_application()
"""
WSGI config for breathe_esg project.
"""

import os

from django.core.wsgi import get_wsgi_application

# Default to the combined settings package which routes via DJANGO_ENV
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "breathe_esg.settings")

application = get_wsgi_application()
