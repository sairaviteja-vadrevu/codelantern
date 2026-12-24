FROM python:3.14-slim
WORKDIR /app

# Copy the package list first. While it stays the same,
# Docker reuses the installed packages and builds in seconds.
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

ENV PYTHONUNBUFFERED=1
# Do not run as root inside the container
USER nobody
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--proxy-headers", "--forwarded-allow-ips", "*"]
