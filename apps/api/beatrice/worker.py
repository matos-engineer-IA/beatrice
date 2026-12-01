"""Worker de geração. O estado de cada job permanece no banco."""
import logging
import os
import time

from .core_engine import Worker, storage_from_env
from .core_store import CoreStore
from .store import Store


def main():
    logging.basicConfig(level=logging.INFO)
    storage = storage_from_env()
    database = os.getenv("BEATRICE_DATABASE")
    if not storage or not database or database == ":memory:":
        raise SystemExit("Configure BEATRICE_CORE_STORAGE e um banco persistente compartilhado.")
    store = Store(database)
    try:
        worker = Worker(CoreStore(store), storage)
        last_cleanup = 0
        while True:
            now = time.monotonic()
            if now - last_cleanup >= 30:
                worker.cleanup()
                last_cleanup = now
            if not worker.consume():
                time.sleep(0.5)
    finally:
        store.close()


if __name__ == "__main__":
    main()
