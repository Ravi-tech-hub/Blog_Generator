from contextlib import contextmanager
from pathlib import Path

from langgraph.checkpoint.sqlite import SqliteSaver


BASE_DIR = Path(__file__).resolve().parent
DATABASE_PATH = BASE_DIR / "blog_checkpoints.sqlite"


@contextmanager
def get_checkpointer():

    with SqliteSaver.from_conn_string(
        str(DATABASE_PATH)
    ) as checkpointer:
        yield checkpointer